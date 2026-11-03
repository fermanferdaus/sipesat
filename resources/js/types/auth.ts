export type UserRole = 'masyarakat' | 'petugas' | 'admin';

export type User = {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    has_complete_profile: boolean;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
};

export type Auth = {
    user: User | null;
};
