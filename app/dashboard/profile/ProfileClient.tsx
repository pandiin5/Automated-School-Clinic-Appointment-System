'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Camera, Save, User, Mail, Hash, GraduationCap, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Profile } from '@/lib/types';

interface Props {
  profile: Profile;
}

export default function ProfileClient({ profile: initialProfile }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState(initialProfile);
  const [fullName, setFullName] = useState(initialProfile.full_name);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialProfile.avatar_url);

  const handleAvatarClick = () => fileInputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show preview immediately
    const reader = new FileReader();
    reader.onload = (ev) => setPreviewUrl(ev.target?.result as string);
    reader.readAsDataURL(file);

    setUploading(true);
    const ext = file.name.split('.').pop();
    const fileName = `${profile.id}-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(fileName, file, { upsert: true });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      setUploading(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName);

    await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', profile.id);
    setProfile({ ...profile, avatar_url: publicUrl });
    setPreviewUrl(publicUrl);
    setUploading(false);
  };

  const handleSave = async () => {
    if (!fullName.trim()) return;
    setSaving(true);
    await supabase.from('profiles').update({ full_name: fullName.trim() }).eq('id', profile.id);
    setSaving(false);
    setSaved(true);
    setTimeout(() => { setSaved(false); router.refresh(); }, 1500);
  };

  const initials = fullName?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-slate-700/30 transition text-slate-400">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white">Edit Profile</h1>
          <p className="text-sm text-slate-400">Update your name and photo</p>
        </div>
      </motion.div>

      {saved && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> Profile updated successfully!
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass-card-static p-6 sm:p-8">
        {/* Avatar */}
        <div className="flex flex-col items-center mb-6">
          <button onClick={handleAvatarClick} className="relative group cursor-pointer mb-3">
            {previewUrl ? (
              <img src={previewUrl} alt="Avatar" className="w-24 h-24 rounded-full object-cover border-2 border-teal-500/30" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-teal-500 to-indigo-500 flex items-center justify-center text-white text-2xl font-bold">
                {initials}
              </div>
            )}
            <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="w-6 h-6 text-white" />
            </div>
            {uploading && (
              <div className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-teal-400 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </button>
          <p className="text-xs text-slate-500">Click to change photo</p>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </div>

        {/* Form */}
        <div className="space-y-4">
          <div>
            <label className="input-label flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> Full Name</label>
            <input value={fullName} onChange={e => setFullName(e.target.value)} className="input-field" placeholder="Your full name" />
          </div>
          <div>
            <label className="input-label flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Email</label>
            <input value={profile.email} disabled className="input-field opacity-50 cursor-not-allowed" />
          </div>
          <div>
            <label className="input-label flex items-center gap-1.5"><Hash className="w-3.5 h-3.5" /> Student ID</label>
            <input value={profile.student_id} disabled className="input-field opacity-50 cursor-not-allowed" />
          </div>
          <div>
            <label className="input-label flex items-center gap-1.5"><GraduationCap className="w-3.5 h-3.5" /> Grade & Section</label>
            <input value={profile.grade_section} disabled className="input-field opacity-50 cursor-not-allowed" />
          </div>
        </div>

        <button onClick={handleSave} disabled={saving || !fullName.trim() || fullName === initialProfile.full_name}
          className="btn-primary w-full mt-6 py-3 flex items-center justify-center gap-2 disabled:opacity-40">
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          <Save className="w-4 h-4 relative z-10" />
        </button>
      </motion.div>
    </div>
  );
}
