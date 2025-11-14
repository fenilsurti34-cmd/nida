import React from 'react';

interface IconProps {
    name: 'google' | 'spark' | 'document_scanner' | 'bolt' | 'network_intelligence' | 'close' | 'history';
    className?: string;
}

const Icon: React.FC<IconProps> = ({ name, className = 'w-5 h-5' }) => {
    const iconStyle: React.SVGAttributes<SVGElement> = {
      strokeWidth: 1.5,
      stroke: 'currentColor',
      fill: 'none',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    };

    const icons: Record<typeof name, React.ReactNode> = {
        google: (
            <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M21.35,11.1H12.18V13.83H18.69C18.36,17.64 15.19,19.27 12.19,19.27C8.36,19.27 5,16.25 5,12C5,7.9 8.2,4.73 12.19,4.73C15.29,4.73 17.1,6.7 17.1,6.7L19,4.72C19,4.72 16.56,2 12.19,2C6.42,2 2.03,6.8 2.03,12C2.03,17.05 6.16,22 12.19,22C17.6,22 21.54,18.33 21.54,12.81C21.54,11.76 21.35,11.1 21.35,11.1V11.1Z"></path></svg>
        ),
        spark: (
             <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" {...iconStyle}>
                <path d="M12 2.69l.94 5.66 5.91.86-4.28 4.17 1.01 5.89L12 16.31l-5.58 2.93 1.01-5.89-4.28-4.17 5.91-.86L12 2.69z" />
             </svg>
        ),
        document_scanner: (
            <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
                <path d="M16 2 H8 C5.79 2 4 3.79 4 6 V18 C4 20.21 5.79 22 8 22 H16 C18.21 22 20 20.21 20 18 V8 L16 2 Z"></path>
            </svg>
        ),
        bolt: (
            <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" {...iconStyle}>
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
            </svg>
        ),
        network_intelligence: (
             <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" {...iconStyle}>
                <path d="M18 8.5L15 12l3 3.5"></path><path d="M12 2v20"></path><path d="M6 8.5L9 12l-3 3.5"></path>
             </svg>
        ),
        close: (
            <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" {...iconStyle}>
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
        ),
        history: (
            <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" {...iconStyle}>
                <path d="M1 4v6h6" />
                <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
            </svg>
        ),
    };

    return icons[name] || null;
}

export default Icon;