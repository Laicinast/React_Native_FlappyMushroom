import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, Image, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const GRAVITY = 0.5;
const JUMP_VELOCITY = -10;
const MUSHROOM_SIZE = 150;
const PIPE_WIDTH = 60;
const PIPE_GAP = 380;
const PIPE_SPEED = 5;

// Sprites aus dem lokalen Assets-Ordner laden
const MUSHROOM_SPRITES = {
  up: require('../assets/sprites/Mushroom_normal.png'),
  jump: require('../assets/sprites/Mushroom_jump.png'),
  down: require('../assets/sprites/Mushroom_fall.png')
};

// Hintergrund und Pipe Sprites
const BACKGROUND_SPRITE = require('../assets/sprites/Background.png'); 
const PIPE_SPRITE = require('../assets/sprites/Pipe.png'); 

interface Pipe {
  x: number;
  topHeight: number;
  scored: boolean;
  id: string;
}

export default function App() {
  const [gameState, setGameState] = useState<'ready' | 'playing' | 'gameOver'>('ready');
  const [score, setScore] = useState(0);
  const [mushroomY, setMushroomY] = useState(SCREEN_HEIGHT / 2);
  const [velocity, setVelocity] = useState(0);
  const [pipes, setPipes] = useState<Pipe[]>([]);
  const [mushroomSprite, setMushroomSprite] = useState<'up' | 'jump' | 'down'>('down');

  const gameLoopRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const velocityRef = useRef(0);
  const mushroomYRef = useRef(SCREEN_HEIGHT / 2);
  const pipeCounterRef = useRef<number>(1);

  useEffect(() => {
    velocityRef.current = velocity;
  }, [velocity]);

  useEffect(() => {
    mushroomYRef.current = mushroomY;
  }, [mushroomY]);

  // Sprite basierend auf Geschwindigkeit aktualisieren
  useEffect(() => {
    if (gameState === 'playing') {
      if (velocity < -2) {
        setMushroomSprite('up');
      } else if (velocity > 2) {
        setMushroomSprite('down');
      }
    }
  }, [velocity, gameState]);

  const clearLoop = () => {
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
      gameLoopRef.current = null;
    }
  };

  const animateJump = () => {
    setMushroomSprite('jump');
    setTimeout(() => {
      setMushroomSprite('up');
    }, 150);
  };

  const startGame = () => {
    setMushroomY(SCREEN_HEIGHT / 2);
    mushroomYRef.current = SCREEN_HEIGHT / 2;
    setVelocity(0);
    velocityRef.current = 0;
    setScore(0);
    pipeCounterRef.current = 1;

    setPipes([
      {
        x: SCREEN_WIDTH,
        topHeight: Math.random() * (SCREEN_HEIGHT - PIPE_GAP - 200) + 50,
        scored: false,
        id: 'pipe_0'
      }
    ]);
    setGameState('playing');
  };

  const jump = () => {
    if (gameState === 'ready') {
      startGame();
      // Beim Start auch Jump-Animation zeigen
      animateJump();
    } else if (gameState === 'playing') {
      setVelocity(JUMP_VELOCITY);
      velocityRef.current = JUMP_VELOCITY;
      animateJump();
    } else if (gameState === 'gameOver') {
      startGame();
    }
  };

  useEffect(() => {
    if (gameState !== 'playing') {
      clearLoop();
      return;
    }

    gameLoopRef.current = setInterval(() => {
      const newVelocity = velocityRef.current + GRAVITY;
      velocityRef.current = newVelocity;
      setVelocity(newVelocity);

      const newMushroomY = mushroomYRef.current + newVelocity;

      if (newMushroomY > SCREEN_HEIGHT - MUSHROOM_SIZE || newMushroomY < 0) {
        setGameState('gameOver');
        clearLoop();
        return;
      }

      mushroomYRef.current = newMushroomY;
      setMushroomY(newMushroomY);

      setPipes(currentPipes => {
        let updatedPipes = currentPipes.map(pipe => ({ ...pipe, x: pipe.x - PIPE_SPEED }));

        const lastPipe = updatedPipes[updatedPipes.length - 1];
        if (lastPipe && lastPipe.x < SCREEN_WIDTH - 250) {
          updatedPipes.push({
            x: SCREEN_WIDTH,
            topHeight: Math.random() * (SCREEN_HEIGHT - PIPE_GAP - 200) + 50,
            scored: false,
            id: `pipe_${pipeCounterRef.current}`
          });
          pipeCounterRef.current++;
        }

        updatedPipes = updatedPipes.filter(pipe => pipe.x > -PIPE_WIDTH);

        const mushroomLeft = SCREEN_WIDTH / 4;
        const mushroomRight = mushroomLeft + MUSHROOM_SIZE;
        const mushroomTop = newMushroomY;
        const mushroomBottom = newMushroomY + MUSHROOM_SIZE;

        updatedPipes = updatedPipes.map(pipe => {
          if (
            mushroomRight > pipe.x &&
            mushroomLeft < pipe.x + PIPE_WIDTH &&
            (mushroomTop < pipe.topHeight || mushroomBottom > pipe.topHeight + PIPE_GAP)
          ) {
            setGameState('gameOver');
            clearLoop();
          }

          if (!pipe.scored && pipe.x + PIPE_WIDTH < mushroomLeft) {
            setScore(prev => prev + 1);
            return { ...pipe, scored: true };
          }

          return pipe;
        });

        return updatedPipes;
      });
    }, 1000 / 60);

    return clearLoop;
  }, [gameState]);

  return (
    <TouchableOpacity style={styles.container} activeOpacity={1} onPress={jump}>
      {/* Hintergrund Sprite */}
      <ImageBackground 
        source={BACKGROUND_SPRITE}
        style={styles.background}
        resizeMode="cover"
      >
      </ImageBackground>

      {pipes.map(pipe => (
        <View key={pipe.id}>
          {/* Obere Pipe mit Sprite */}
          <ImageBackground
            source={PIPE_SPRITE}
            style={[styles.pipe, { 
              left: pipe.x, top: 0, 
              height: pipe.topHeight, 
              //transform: [{ scaleY: -1 }] // Dreht die untere Pipe um
              }]} 
            resizeMode="stretch"
          >
          </ImageBackground>
          
          {/* Untere Pipe mit Sprite */}
          <ImageBackground
            source={PIPE_SPRITE}
            style={[styles.pipe, { 
              left: pipe.x, 
              top: pipe.topHeight + PIPE_GAP, 
              height: SCREEN_HEIGHT - pipe.topHeight - PIPE_GAP,
            }]}
            resizeMode="stretch"
          >
          </ImageBackground>
        </View>
      ))}

      {/* Mushroom mit eigenem Sprite */}
      <View style={[styles.mushroom, { left: SCREEN_WIDTH / 4, top: mushroomY }]}>
        <Image 
          source={MUSHROOM_SPRITES[mushroomSprite]}
          style={styles.mushroomImage}
          resizeMode="contain"
        />
      </View>

      {gameState === 'playing' && <Text style={styles.score}>{score}</Text>}

      {gameState === 'ready' && (
        <View style={styles.messageContainer}>
          <Text style={styles.title}>Flappy Mushroom</Text>
          <Text style={styles.instruction}>Tippe um zu starten</Text>
        </View>
      )}

      {gameState === 'gameOver' && (
        <View style={styles.messageContainer}>
          <Text style={styles.gameOver}>Game Over!</Text>
          <Text style={styles.finalScore}>Score: {score}</Text>
          <Text style={styles.instruction}>Tippe um neu zu starten</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1,},
  background: { 
    position: 'absolute', 
    width: SCREEN_WIDTH, 
    height: SCREEN_HEIGHT 
  },

  mushroom: { position: 'absolute', width: MUSHROOM_SIZE, height: MUSHROOM_SIZE },
  mushroomImage: {
    width: MUSHROOM_SIZE,
    height: MUSHROOM_SIZE,
    position: 'absolute',
    zIndex: 2,
  },
  
  pipe: {
    position: 'absolute',
    width: PIPE_WIDTH,
    overflow: 'hidden',
  },
 
  score: {
    position: 'absolute',
    top: 50,
    alignSelf: 'center',
    fontSize: 72,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 3,
    zIndex: 100,
  },
  messageContainer: {
    position: 'absolute',
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 100,
  },
  title: { fontSize: 48, fontWeight: 'bold', color: '#fff', marginBottom: 20 },
  gameOver: { fontSize: 48, fontWeight: 'bold', color: '#ff6b6b', marginBottom: 10 },
  finalScore: { fontSize: 36, fontWeight: 'bold', color: '#fff', marginBottom: 20 },
  instruction: { fontSize: 24, color: '#fff' }
});