'use client';

import React from 'react';
import { Select } from '@medpulse/ui';
import { apiClient } from '@medpulse/api-client';
import type { County, Constituency, Ward } from '@medpulse/shared';

export interface LocationSelectorProps {
  language: 'sw' | 'en';
  onLocationChange?: (location: {
    county?: County;
    constituency?: Constituency;
    ward?: Ward;
  }) => void;
  showWards?: boolean;
}

export function LocationSelector({
  language,
  onLocationChange,
  showWards = true,
}: LocationSelectorProps) {
  const [counties, setCounties] = React.useState<County[]>([]);
  const [constituencies, setConstituencies] = React.useState<Constituency[]>([]);
  const [wards, setWards] = React.useState<Ward[]>([]);

  const [selectedCounty, setSelectedCounty] = React.useState<number | null>(null);
  const [selectedConstituency, setSelectedConstituency] = React.useState<number | null>(null);
  const [selectedWard, setSelectedWard] = React.useState<number | null>(null);

  const [loading, setLoading] = React.useState(false);

  // Fetch counties on mount
  React.useEffect(() => {
    async function fetchCounties() {
      setLoading(true);
      const response = await apiClient.getCounties();
      if (response.success && response.data) {
        setCounties(response.data);
      }
      setLoading(false);
    }
    fetchCounties();
  }, []);

  // Fetch constituencies when county changes
  React.useEffect(() => {
    if (!selectedCounty) {
      setConstituencies([]);
      setSelectedConstituency(null);
      return;
    }

    async function fetchConstituencies() {
      setLoading(true);
      const response = await apiClient.getConstituencies(selectedCounty!);
      if (response.success && response.data) {
        setConstituencies(response.data);
      }
      setLoading(false);
    }
    fetchConstituencies();
  }, [selectedCounty]);

  // Fetch wards when constituency changes
  React.useEffect(() => {
    if (!selectedConstituency || !showWards) {
      setWards([]);
      setSelectedWard(null);
      return;
    }

    async function fetchWards() {
      setLoading(true);
      const response = await apiClient.getWards(selectedConstituency!);
      if (response.success && response.data) {
        setWards(response.data);
      }
      setLoading(false);
    }
    fetchWards();
  }, [selectedConstituency, showWards]);

  // Notify parent of location changes
  React.useEffect(() => {
    const county = counties.find((c) => c.id === selectedCounty);
    const constituency = constituencies.find((c) => c.id === selectedConstituency);
    const ward = wards.find((w) => w.id === selectedWard);

    onLocationChange?.({ county, constituency, ward });
  }, [selectedCounty, selectedConstituency, selectedWard, counties, constituencies, wards, onLocationChange]);

  const countyOptions = [
    { value: '', label: language === 'sw' ? 'Chagua Kaunti' : 'Select County' },
    ...counties.map((c) => ({
      value: String(c.id),
      label: language === 'sw' && c.name_sw ? c.name_sw : c.name_en,
    })),
  ];

  const constituencyOptions = [
    { value: '', label: language === 'sw' ? 'Chagua Jimbo' : 'Select Constituency' },
    ...constituencies.map((c) => ({
      value: String(c.id),
      label: language === 'sw' && c.name_sw ? c.name_sw : c.name_en,
    })),
  ];

  const wardOptions = [
    { value: '', label: language === 'sw' ? 'Chagua Wadi' : 'Select Ward' },
    ...wards.map((w) => ({
      value: String(w.id),
      label: language === 'sw' && w.name_sw ? w.name_sw : w.name_en,
    })),
  ];

  return (
    <div className="space-y-4">
      <Select
        label={language === 'sw' ? 'Kaunti' : 'County'}
        options={countyOptions}
        value={selectedCounty ? String(selectedCounty) : ''}
        onChange={(e) => {
          const value = e.target.value;
          setSelectedCounty(value ? parseInt(value, 10) : null);
          setSelectedConstituency(null);
          setSelectedWard(null);
        }}
        disabled={loading || counties.length === 0}
      />

      {selectedCounty && (
        <Select
          label={language === 'sw' ? 'Jimbo' : 'Constituency'}
          options={constituencyOptions}
          value={selectedConstituency ? String(selectedConstituency) : ''}
          onChange={(e) => {
            const value = e.target.value;
            setSelectedConstituency(value ? parseInt(value, 10) : null);
            setSelectedWard(null);
          }}
          disabled={loading || constituencies.length === 0}
        />
      )}

      {showWards && selectedConstituency && (
        <Select
          label={language === 'sw' ? 'Wadi' : 'Ward'}
          options={wardOptions}
          value={selectedWard ? String(selectedWard) : ''}
          onChange={(e) => {
            const value = e.target.value;
            setSelectedWard(value ? parseInt(value, 10) : null);
          }}
          disabled={loading || wards.length === 0}
        />
      )}
    </div>
  );
}
