import { twMerge } from 'tailwind-merge';

// Ghép className, bỏ giá trị rỗng/false; class Tailwind trùng loại thì class đứng sau thắng
export const cn = (...classes) => twMerge(classes.flat().filter(Boolean).join(' '));
