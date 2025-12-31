import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  SafeAreaView,
  TextInput,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import TripCard from '../components/TripCard';
import PostCard from '../components/PostCard';
import { getTrips, Trip } from '../services/tripService';

// Helper to format dates like "Oct 4–7"
function formatDateRange(startDate?: string, endDate?: string): string {
  if (!startDate || !endDate) return '';
  const start = new Date(startDate);
  const end = new Date(endDate);
  const startMonth = start.toLocaleDateString('en-US', { month: 'short' });
  const startDay = start.getDate();
  const endDay = end.getDate();
  return `${startMonth} ${startDay}–${endDay}`;
}

interface TripItem {
  id: string;
  type: 'trip';
  title: string;
  dates: string;
  upvotes?: number;
}

interface PostItem {
  id: string;
  type: 'post';
  author: string;
  text: string;
  likes: number;
}

type FeedItem = TripItem | PostItem;

const mockData: FeedItem[] = [
  {
    id: 'p1',
    type: 'post',
    author: 'mira',
    text: 'Sunrise over the ridge!',
    likes: 123,
  },
];

const SORT_OPTIONS = [
  { label: 'All', value: 'newest' },
  { label: 'Popular', value: 'popular' },
  { label: 'Newest', value: 'newest' },
  { label: 'Upcoming', value: 'upcoming' },
] as const;

function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 16,
        marginRight: 8,
        backgroundColor: active ? '#2aa3ff' : '#1a1f29',
      }}
    >
      <Text style={{ color: active ? '#fff' : '#9aa0a6', fontSize: 12 }}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function HomeFeedScreen() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeChip, setActiveChip] = useState<string>('All');

  useEffect(() => {
    setLoading(true);
    let sortValue: 'popular' | 'newest' | 'upcoming' = 'newest';

    // Map active chip to sort value
    if (activeChip === 'Popular') sortValue = 'popular';
    else if (activeChip === 'Newest') sortValue = 'newest';
    else if (activeChip === 'Upcoming') sortValue = 'upcoming';
    // 'All' falls back to 'newest' (default)

    getTrips(sortValue)
      .then((data) => {
        setTrips(data);
      })
      .catch((err) => {
        console.error('Failed to fetch trips:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [activeChip]);

  const listData: FeedItem[] = [
    ...trips.map(t => ({
      id: t.id,
      type: 'trip' as const,
      title: t.title,
      dates: formatDateRange(t.startDate, t.endDate),
      upvotes: t.likeCount,
    })),
    // Only show mock posts if 'All' is selected? Or always?
    // User requirement: "display the real data from mongodb".
    // I'll keep mock data only for 'All' or 'Newest' maybe?
    // For now, let's keep it simple and just append it always, or maybe filter it out for specific views if needed.
    // The user didn't specify removing mock data, just displaying real trip data.
    ...mockData
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0b0e14' }}>
      <FlatList
        data={loading ? [] : listData}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={{ padding: 12 }}>
            {item.type === 'trip' ? (
              <TripCard
                title={item.title ?? ''}
                subtitle={item.dates}
                upvotes={item.upvotes}
              />
            ) : (
              <PostCard
                author={item.author ?? ''}
                text={item.text ?? ''}
                likes={item.likes}
              />
            )}
          </View>
        )}
        ListEmptyComponent={
          loading ? (
            <View style={{ padding: 20, alignItems: 'center' }}>
              <ActivityIndicator size="large" color="#2aa3ff" />
            </View>
          ) : (
            <View style={{ padding: 20, alignItems: 'center' }}>
              <Text style={{ color: '#9aa0a6' }}>No trips found</Text>
            </View>
          )
        }
        ListHeaderComponent={
          <View style={{ padding: 12 }}>
            <Text
              style={{
                fontSize: 24,
                fontWeight: '600',
                color: '#e6eaf2',
                marginBottom: 12,
              }}
            >
              Dream Trips
            </Text>
            <TextInput
              placeholder="Search for trips"
              placeholderTextColor="#6b7280"
              style={{
                backgroundColor: '#121722',
                color: '#e6eaf2',
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: '#1b2230',
                marginBottom: 10,
              }}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 12 }}
            >
              {SORT_OPTIONS.map((option) => (
                <Chip
                  key={option.label}
                  label={option.label}
                  active={activeChip === option.label}
                  onPress={() => setActiveChip(option.label)}
                />
              ))}
              <Chip label="Weekend" />
              <Chip label="Beginner" />
            </ScrollView>
          </View>
        }
      />
    </SafeAreaView>
  );
}
