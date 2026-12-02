import React from 'react';

export function BlobBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 overflow-hidden pointer-events-none z-0"
    >
      {/* Top-left lavender-periwinkle clay blob */}
      <div
        className="animate-blob-one absolute -top-28 -left-24 w-[440px] h-[420px] opacity-70"
        style={{
          borderRadius: '56% 44% 62% 38% / 44% 58% 42% 56%',
          background:
            'radial-gradient(circle at 35% 30%, #e0e7ff 0%, #ddd6fe 55%, rgba(221, 214, 254, 0) 78%)',
        }}
      />

      {/* Mid-right soft peach-rose organic blob */}
      <div
        className="animate-blob-two absolute top-1/4 -right-28 w-[460px] h-[440px] opacity-65"
        style={{
          borderRadius: '42% 58% 46% 54% / 54% 38% 62% 46%',
          background:
            'radial-gradient(circle at 40% 35%, #fce7f3 0%, #fde68a 58%, rgba(253, 230, 138, 0) 80%)',
        }}
      />

      {/* Bottom-left mint-sky organic blob */}
      <div
        className="animate-blob-one absolute -bottom-32 left-1/4 w-[520px] h-[400px] opacity-60"
        style={{
          borderRadius: '48% 52% 58% 42% / 52% 44% 56% 48%',
          background:
            'radial-gradient(circle at 45% 40%, #ccfbf1 0%, #e0f2fe 58%, rgba(224, 242, 254, 0) 80%)',
        }}
      />
    </div>
  );
}
