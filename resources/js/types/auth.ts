export type UserRole = 'masyarakat' | 'petugas' | 'admin';

export type User = {
    id: number;
    name: string;
    email: string;
    role: UserRole | { id: number; code: UserRole; name: string };
    account_status?: 'active' | 'inactive' | 'suspended';
    has_complete_profile: boolean;
    avatar?: string;
    profile_photo?: boolean;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
};

export type Auth = {
    user: (Omit<User, 'role'> & { role: UserRole }) | null;
};
