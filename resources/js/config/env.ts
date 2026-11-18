import { z } from 'zod';

const envSchema = z.object({
    VITE_APP_NAME: z.string().default('SIPESAT'),
    VITE_API_URL: z.string().default('/api/v1'),
});

const parsedEnv = envSchema.safeParse(import.meta.env);

if (!parsedEnv.success) {
    console.error(
        'Invalid environment configuration:',
        parsedEnv.error.format(),
    );
    throw new Error('Invalid environment configuration');
}

export const env = Object.freeze(parsedEnv.data);
export default env;
