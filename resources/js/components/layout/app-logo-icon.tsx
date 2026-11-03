import type { ImgHTMLAttributes } from 'react';

export default function AppLogoIcon(
    props: ImgHTMLAttributes<HTMLImageElement>,
) {
    return (
        <img
            src="/logo-polri.svg"
            alt="Lambang Polri"
            {...props}
            className={`object-contain ${props.className || 'h-8 w-8'}`}
        />
    );
}
