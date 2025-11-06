import { Link } from 'expo-router';
import React from 'react';
import { Dimensions, Image, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const BACKGROUND_SPRITE = require('../assets/sprites/Background.png'); 
const MUSHROOM_SPRITE = require('../assets/sprites/Mushroom_stand.png'); 

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const LayoutHome = () => {
  return (
    <View style={styles.container}>
      <ImageBackground 
        source={BACKGROUND_SPRITE}
        style={styles.background}
        resizeMode="cover"
      />

      <Text style={styles.title}>Flappy Mushroom</Text>

      <View style={styles.spriteContainer}>
        <Image 
          source={MUSHROOM_SPRITE}
          style={styles.mushroomImage}
          resizeMode="contain"
        />

        <Link href="/game" asChild>
          <TouchableOpacity style={styles.startButton}>
            <Text style={styles.startButtonText}>Start</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </View>
  )
}

export default LayoutHome

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  background: { 
    position: 'absolute', 
    width: SCREEN_WIDTH, 
    height: SCREEN_HEIGHT,
  },

  title: {
    fontWeight: 'bold',
    fontSize: 40,
    marginBottom: 50,
    textAlign: 'center',
    color: '#fff',
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 3,
  },

  spriteContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: SCREEN_WIDTH,
    height: 400, // gleiche Höhe wie der Sprite
  },

  mushroomImage: {
    height: 400,
    width: 300,
  },

  startButton: {
    position: 'absolute', // über Sprite legen
    bottom: 120,           // passt die Position über dem Bauch an
    backgroundColor: '#0d3d19ff',
    paddingVertical: 15,
    paddingHorizontal: 60,
    borderRadius: 10,
  },

  startButtonText: {
    fontSize: 30,
    color: 'white',
    fontWeight: 'bold',
  },
});

