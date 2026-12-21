import type { Session } from '@supabase/supabase-js';
import { create } from 'zustand';
import { clearLocalData } from '@/lib/notifications';
import { supabase } from '@/lib/supabase';
import type { Plan, Profile } from '@/types';

interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
  role: 'student' | 'parent';
  classLevel?: string;
  state: string;
}

interface AuthState {
  session: Session | null;
  profile: Profile | null;
  effectivePlan: Plan;
  initialized: boolean;
  init: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<{ needsConfirmation: boolean }>;
  sendPhoneOtp: (phone: string) => Promise<void>;
  verifyPhoneOtp: (phone: string, token: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

let subscribed = false;

export const useAuth = create<AuthState>((set, get) => ({
  session: null,
  profile: null,
  effectivePlan: 'explorer',
  initialized: false,

  init: async () => {
    const { data } = await supabase.auth.getSession();
    set({ session: data.session });
    if (data.session) await get().refreshProfile();
    set({ initialized: true });

    if (!subscribed) {
      subscribed = true;
      supabase.auth.onAuthStateChange((_event, session) => {
        set({ session });
        if (session) get().refreshProfile();
        else set({ profile: null, effectivePlan: 'explorer' });
      });
    }
  },

  refreshProfile: async () => {
    const uid = get().session?.user.id;
    if (!uid) return;
    const [{ data: profile }, { data: plan }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
      supabase.rpc('effective_plan'),
    ]);
    set({ profile: (profile as Profile) ?? null, effectivePlan: (plan as Plan) ?? 'explorer' });
  },

  signIn: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
  },

  signUp: async ({ fullName, email, password, role, classLevel, state }) => {
    const meta = { full_name: fullName.trim(), role, class_level: role === 'student' ? classLevel : null, state };
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: meta }, // the DB trigger copies these into compass.profiles
    });
    if (error) throw error;
    // If email confirmation is off we already have a session: make sure the profile has the extra fields.
    if (data.session) {
      await supabase.from('profiles').update({
        full_name: meta.full_name, role, class_level: meta.class_level, state,
      }).eq('id', data.session.user.id);
      await get().refreshProfile();
    }
    return { needsConfirmation: !data.session };
  },

  sendPhoneOtp: async (phone) => {
    const { error } = await supabase.auth.signInWithOtp({ phone });
    if (error) throw error;
  },

  verifyPhoneOtp: async (phone, token) => {
    const { error } = await supabase.auth.verifyOtp({ phone, token, type: 'sms' });
    if (error) throw error;
  },

  resetPassword: async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    if (error) throw error;
  },

  updateProfile: async (patch) => {
    const uid = get().session?.user.id;
    if (!uid) return;
    const { error } = await supabase.from('profiles').update(patch).eq('id', uid);
    if (error) throw error;
    await get().refreshProfile();
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null, profile: null, effectivePlan: 'explorer' });
  },

  deleteAccount: async () => {
    const { data, error } = await supabase.functions.invoke('delete-account', { body: { confirm: 'DELETE' } });
    if (error || data?.error) {
      const body = await (error as any)?.context?.json?.().catch(() => null);
      throw new Error(body?.error ?? data?.error ?? 'Could not delete your account.');
    }
    // Clear everything stored on this device, then drop the (now invalid) session locally.
    await clearLocalData();
    await supabase.auth.signOut({ scope: 'local' });
    set({ session: null, profile: null, effectivePlan: 'explorer' });
  },
}));

export const isPaid = (plan: Plan) => plan !== 'explorer';
