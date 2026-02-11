import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ImageBackground,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const onboardingData = [
  {
    id: '1',
    title: 'Simple & Hassle-Free Ordering',
    description:
      'Browse and order healthcare products effortlessly. Smooth checkout and quick processing for your convenience.',
    image: require('../assets/onbord1.png'),
  },
  {
    id: '2',
    title: 'Trusted Partners, Fast Delivery',
    description:
      'Our verified partners ensure quality products and timely delivery right to your home.',
    image: require('../assets/onbord2.png'),
  },
  {
    id: '3',
    title: 'Quick Healthcare Delivery',
    description:
      'Get your daily healthcare essentials delivered quickly from trusted nearby stores.',
    image: require('../assets/onbord3.png'),
  },
];

const Onboarding = ({ navigation }) => {
  const { width, height } = useWindowDimensions();
  const flatListRef = useRef(null);
  const [index, setIndex] = useState(0);

  const isLandscape = width > height;

  const onScroll = e => {
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    setIndex(i);
  };

  const handleSkip = () => {
    navigation.replace('Login');
  };

  const renderItem = ({ item }) => (
    <View style={[styles.slide, { width, height }]}>
      {/* 1. IMAGE SECTION - Pushed down to sit on the wave */}
      <View
        style={[
          styles.imageWrapper,
          { height: isLandscape ? height * 0.45 : height * 0.45 },
        ]}
      >
        <Image
          source={item.image}
          style={[
            styles.image,
            {
              width: isLandscape ? width * 0.35 : width * 0.85,
              height: '60%',
              marginTop: isLandscape ? 60 : height * 0.12,
            },
          ]}
        />
      </View>

      {/* 2. WAVE + TEXT SECTION */}
      <ImageBackground
        source={require('../assets/wave.png')}
        resizeMode="stretch"
        style={[
          styles.wave,
          {
            width: width,
            height: isLandscape ? height * 0.6 : height * 0.45,
            marginTop: isLandscape ? -20 : -height * 0.11,
          },
        ]}
      >
        <View
          style={[
            styles.textContainer,
            { marginTop: isLandscape ? 15 : height * 0.15 },
          ]}
        >
          <Text
            style={[
              styles.title,
              {
                fontSize: isLandscape ? 18 : 22,
                marginBottom: isLandscape ? 8 : 12,
              },
            ]}
          >
            {item.title}
          </Text>
          <Text
            style={[
              styles.desc,
              {
                fontSize: isLandscape ? 12 : 14,
                lineHeight: isLandscape ? 18 : 20,
              },
            ]}
          >
            {item.description}
          </Text>
        </View>
      </ImageBackground>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={onboardingData}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={item => item.id}
        onScroll={onScroll}
        scrollEventThrottle={16}
        getItemLayout={(data, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
      />

      {/* FOOTER - Positioned in the white space under the wave */}
      <SafeAreaView
        edges={['bottom']}
        style={[styles.footer, { bottom: isLandscape ? 10 : 30 }]}
      >
        {/* Spacer to help center the dots */}
        <View style={{ width: 80 }} />

        <View style={styles.dots}>
          {onboardingData.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                index === i ? styles.activeDot : styles.inactiveDot,
              ]}
            />
          ))}
        </View>

        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
};

export default Onboarding;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  slide: {
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  imageWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    zIndex: 1,
  },
  image: {
    resizeMode: 'contain',
  },
  wave: {
    alignItems: 'center',
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 35,
  },
  title: {
    fontWeight: '700',
    textAlign: 'center',
    color: '#1A2E35',
  },
  desc: {
    textAlign: 'center',
    color: '#444',
    opacity: 0.8,
  },
  footer: {
    position: 'absolute',
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    // Ensures dots aren't touching the wave graphic
    paddingTop: 20,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    width: 22,
    backgroundColor: '#4A789C',
  },
  inactiveDot: {
    width: 8,
    backgroundColor: '#D5D8DC',
  },
  skipButton: {
    backgroundColor: '#E8F1F5',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  skipText: {
    color: '#4A789C',
    fontSize: 14,
    fontWeight: '600',
  },
});
