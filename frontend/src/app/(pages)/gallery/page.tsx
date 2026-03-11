"use client";

import { useMemo, useState } from 'react';
import Layout from '@/components/layout/Layout';

type GalleryCategory = 'All' | 'Campus' | 'Academics' | 'Community' | 'Events';

const galleryItems = [
  {
    title: 'Creative Arts and Performance Showcase',
    image: '/images/1.jpg',
    category: 'Events' as const
  },
  {
    title: 'Interactive Classroom Learning Session',
    image: '/images/2.jpg',
    category: 'Academics' as const
  },
  {
    title: 'Student Collaboration and Teamwork',
    image: '/images/3.jpg',
    category: 'Community' as const
  },
  {
    title: 'Campus Spaces and Student Facilities',
    image: '/images/4.jpg',
    category: 'Campus' as const
  },
  {
    title: 'School Celebration and Community Event',
    image: '/images/5.jpg',
    category: 'Events' as const
  },
  {
    title: 'Campus Walkthrough and Environment',
    image: '/images/IMG-20250724-WA0013.jpg',
    category: 'Campus' as const
  },
  {
    title: 'Mission and Values in Practice',
    image: '/images/IMG-20250724-WA0014.jpg',
    category: 'Community' as const
  },
  {
    title: 'Academic Program Highlights',
    image: '/images/IMG-20250724-WA0017.jpg',
    category: 'Academics' as const
  },
  {
    title: 'Modern Facilities Spotlight',
    image: '/images/IMG-20250731-WA0023.jpg',
    category: 'Campus' as const
  },
  {
    title: 'Faculty and Mentorship Moments',
    image: '/images/IMG-20250731-WA0024.jpg',
    category: 'Community' as const
  },
  {
    title: 'Student Life Activities',
    image: '/images/IMG-20250731-WA0026.jpg',
    category: 'Events' as const
  },
  {
    title: 'Admissions Open-Day Experience',
    image: '/images/IMG-20260306-WA0041.jpg',
    category: 'Community' as const
  },
  {
    title: 'School Services and Support',
    image: '/images/IMG-20260306-WA0062%20(1).jpg',
    category: 'Campus' as const
  },
  {
    title: 'Community Contact and Engagement',
    image: '/images/IMG-20260306-WA0073.jpg',
    category: 'Community' as const
  },
];

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');

  const categories: GalleryCategory[] = ['All', 'Campus', 'Academics', 'Community', 'Events'];

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') return galleryItems;
    return galleryItems.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  return (
    <Layout>
      <section
        className="relative text-white py-16"
        style={{ backgroundImage: "url('/images/1.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="absolute inset-0 bg-purple-900/60" aria-hidden="true" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <h1 className="text-4xl font-bold">Gallery</h1>
          <p className="mt-4 text-purple-100">Snapshots of learning, creativity, and community at Fourier School.</p>
        </div>
      </section>
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 flex flex-wrap gap-3">
          {categories.map((category) => {
            const isActive = category === activeCategory;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  isActive
                    ? 'bg-purple-600 text-white shadow'
                    : 'bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div key={item.title} className="rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition">
              <div className="rounded-lg overflow-hidden bg-gray-100 aspect-[4/3]">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <h2 className="mt-4 text-base font-semibold text-gray-900">{item.title}</h2>
              <p className="mt-1 text-xs text-gray-500">{item.category}</p>
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
}
