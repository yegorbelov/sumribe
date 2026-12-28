import { useId } from 'react';
import type { SVGProps } from 'react';

export function LogoIcon(props: SVGProps<SVGSVGElement>) {
  const gradId = useId();

  return (
    <svg viewBox='0 0 512 512' aria-hidden='true' focusable='false' {...props}>
      <title id='title'>Sumribe</title>
      <desc id='desc'>
        A charcoal chat bubble with a rounded five-point sparkle and a small
        accent glint.
      </desc>
      <defs>
        <linearGradient id='bubble-gradient' x1='8%' y1='4%' x2='94%' y2='96%'>
          <stop offset='0%' stop-color='#2d333d' />
          <stop offset='100%' stop-color='#434c5c' />
        </linearGradient>
      </defs>

      <path
        fill='url(#bubble-gradient)'
        d='
    M 256 58
    C 379 58 470 129 477 238
    C 484 341 402 429 289 447
    C 233 455 190 438 151 423
    C 119 410 82 416 49 422
    C 28 426 18 411 30 392
    C 47 364 56 338 47 307
    C 39 279 34 258 36 231
    C 43 126 135 58 256 58 Z'
      />

      <path
        fill='#f7f8fa'
        transform='translate(205 268) scale(1.2) translate(-258 -240)'
        d='
    M 254.3 152.0
    Q 264.1 132.3 271.1 153.2
    L 282.5 187.3
    Q 289.4 208.2 311.2 211.4
    L 346.8 216.7
    Q 368.6 219.9 350.9 233.0
    L 321.9 254.4
    Q 304.2 267.5 307.9 289.2
    L 313.8 324.7
    Q 317.5 346.4 299.6 333.6
    L 270.3 312.7
    Q 252.4 299.9 232.9 310.0
    L 200.9 326.7
    Q 181.4 336.9 188.1 315.9
    L 198.9 281.6
    Q 205.5 260.6 189.8 245.2
    L 164.1 220.0
    Q 148.4 204.5 170.4 204.4
    L 206.4 204.1
    Q 228.4 203.9 238.2 184.2 Z'
      />

      <path
        fill='#e9e9e9'
        transform='translate(362 172) scale(2) translate(-371 -169)'
        d='
    M 367.0 139.0
    Q 371.0 133.0 375.0 139.0
    L 381.0 153.0
    Q 383.0 157.0 387.0 159.0
    L 401.0 165.0
    Q 407.0 169.0 401.0 173.0
    L 387.0 179.0
    Q 383.0 181.0 381.0 185.0
    L 375.0 199.0
    Q 371.0 205.0 367.0 199.0
    L 361.0 185.0
    Q 359.0 181.0 355.0 179.0
    L 341.0 173.0
    Q 335.0 169.0 341.0 165.0
    L 355.0 159.0
    Q 359.0 157.0 361.0 153.0 Z'
      />
    </svg>
  );
}
