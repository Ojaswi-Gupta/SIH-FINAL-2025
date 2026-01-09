"use client";

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic'; // Import dynamic from Next.js
import { supabase } from '@/utils/supabase';
import styles from './MapPage.module.css';

// Define the structure of our pest report data
interface PestReport {
  id: number;
  created_at: string;
  pest_name: string;
  latitude: number;
  longitude: number;
}

// Dynamically import the MapComponent with SSR (Server-Side Rendering) turned off
const Map = dynamic(() => import('./MapComponent'), { 
  ssr: false,
  loading: () => <div className={styles.loading}>Loading Map...</div>
});

export default function MapPage() {
  const [reports, setReports] = useState<PestReport[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('pest_reports')
        .select('*');
      
      if (error) {
        console.error("Error fetching pest reports:", error);
      } else if (data) {
        setReports(data);
      }
      setLoading(false);
    };

    fetchReports();
  }, []);

  return (
    <div className={styles.mapPageContainer}>
      <div className={styles.header}>
        <h1>Live Pest Outbreak Map</h1>
        <p>Real-time pest sightings reported by users across the region.</p>
      </div>
      <div className={styles.mapContainer}>
        {loading ? (
          <div className={styles.loading}>Loading Map Data...</div>
        ) : (
          <Map reports={reports} />
        )}
      </div>
    </div>
  );
}