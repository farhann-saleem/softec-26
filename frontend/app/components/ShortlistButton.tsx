"use client";

import { useState } from 'react';
import { Heart } from 'lucide-react';

export function ShortlistButton({ id }: { id?: string }) {
  const [liked, setLiked] = useState(false);

  return (
    <button
      onClick={(e) => { e.stopPropagation(); setLiked(!liked); }}
      className={`p-2 rounded-xl transition-all duration-200 ${
        liked
          ? 'text-rose-500 bg-rose-50 hover:bg-rose-100'
          : 'text-gray-400 hover:text-rose-400 hover:bg-gray-100'
      }`}
    >
      <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
    </button>
  );
}
