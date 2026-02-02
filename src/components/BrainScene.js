// src/components/BrainScene.js
import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';
import NodeCluster from './NodeCluster';
import { createMaterialManager, updateShaderUniform } from '../utils/materialHelpers';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * BrainScene Component - Central hub for 3D brain and portfolio interactivity
 * Manages multiple NodeCluster instances, global state, and animations
 */
const BrainScene = () => {
  // Refs
  const brainRef = useRef();
  const sceneContainerRef = useRef();
  const lenisRef = useRef();
  const animationRef = useRef({
    scrollTimeline: null,
    rotationTween: null,
    materialUpdates: []
  });

  // State
  const [activeNodeId, setActiveNodeId] = useState(null);
  const [hoveredNodeId, setHoveredNodeId] = useState(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrollReady, setIsScrollReady] = useState(false);
  const [clusters, setClusters] = useState([]);

  // Material manager instance
  const materialManager = useMemo(() => createMaterialManager(), []);

  // Initialize Lenis smooth scroll
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    // Sync Lenis with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    // RAF loop for Lenis
    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);

    // Handle scroll progress updates
    lenis.on('scroll', ({ progress, limit }) => {
      const normalizedProgress = progress / (limit || 1);
      setScrollProgress(normalizedProgress);
      
      // Update global scroll progress for shaders
      materialManager.updateAll(0.016); // Approximate 60fps delta
    });

    lenisRef.current = lenis;
    setIsScrollReady(true);

    return () => {
      lenis.destroy();
    };
  }, [materialManager]);

  // Sample cluster data - in production, this would come from an API or data file
  const clusterData = useMemo(() => [
    {
      id: 'projects-cluster',
      type: 'projects',
      position: [0, 2, -8],
      radius: 3,
      nodes: [
        { id: 'project-1', title: 'E-Commerce Platform', color: '#4F46E5', content: 'Full-stack e-commerce solution' },
        { id: 'project-2', title: 'Healthcare Dashboard', color: '#7C3AED', content: 'Real-time patient monitoring' },
        { id: 'project-3', title: 'AI Assistant', color: '#6366F1', content: 'Voice-controlled AI assistant' },
        { id: 'project-4', title: 'Portfolio Website', color: '#8B5CF6', content: 'Interactive portfolio showcase' }
      ]
    },
    {
      id: 'skills-cluster',
      type: 'skills',
      position: [-6, 0, -4],
      radius: 2.5,
      nodes: [
        { id: 'skill-1', title: 'React/Three.js', color: '#F59E0B', content: '3D interactive interfaces' },
        { id: 'skill-2', title: 'Node.js', color: '#D97706', content: 'Backend development' },
        { id: 'skill-3', title: 'UI/UX Design', color: '#FBBF24', content: 'User experience design' },
        { id: 'skill-4', title: 'GSAP/Lenis', color: '#FCD34D', content: 'Advanced animations' }
      ]
    },
    {
      id: 'moodboards-cluster',
      type: 'moodboards',
      position: [6, -1, -5],
      radius: 2.8,
      nodes: [
        { id: 'moodboard-1', title: 'Dark Theme', color: '#10B981', content: 'Minimal dark interface' },
        { id: 'moodboard-2', title: 'Neon Futurism', color: '#34D399', content: 'Cyberpunk aesthetic' },
        { id: 'moodboard-3', title: 'Organic Shapes', color: '#6EE7B7', content: 'Natural fluid forms' },
        { id: 'moodboard-4', title: 'Abstract Art', color: '#A7F3D0', content: 'Colorful abstract patterns' }
      ]
    }
  ], []);

  // Initialize clusters on mount
  useEffect(() => {
    setClusters(clusterData);
  }, [clusterData]);

  // Handle node clicks globally
  const handleNodeClick = useCallback((nodeData) => {
    console.log('Node clicked:', nodeData);
    setActiveNodeId(nodeData.nodeId || nodeData.id);
    
    // Emit custom event for external components
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('portfolio:nodeSelected', {
        detail: nodeData
      }));
    }
  }, []);

  // Handle node hover globally
  const handleNodeHover = useCallback(({ nodeId, nodeData, isHovering }) => {
    setHoveredNodeId(isHovering ? nodeId : null);
    
    if (isHovering) {
      console.log('Node hovered:', nodeData);
    }
  }, []);

  // Setup GSAP animations for brain rotation
  useEffect(() => {
    if (!brainRef.current || !isScrollReady) return;

    // Create scroll-driven brain rotation
    animationRef.current.scrollTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: sceneContainerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1,
        onUpdate: (self) => {
          if (brainRef.current) {
            // Smooth rotation based on scroll
            brainRef.current.rotation.y = self.progress * Math.PI * 2;
            
            // Subtle floating motion
            brainRef.current.position.y = Math.sin(self.progress * Math.PI * 4) * 0.5;
          }
        }
      }
    });

    // Pulse animation for brain
    animationRef.current.rotationTween = gsap.to(brainRef.current.rotation, {
      duration: 20,
      y: Math.PI * 2,
      repeat: -1,
      ease: 'none'
    });

    return () => {
      if (animationRef.current.scrollTimeline) {
        animationRef.current.scrollTimeline.kill();
      }
      if (animationRef.current.rotationTween) {
        animationRef.current.rotationTween.kill();
      }
    };
  }, [isScrollReady]);

  // Update brain material based on interactions
  useEffect(() => {
    if (!brainRef.current) return;

    const brainMaterial = brainRef.current.material;
    if (brainMaterial && brainMaterial.uniforms) {
      updateShaderUniform(brainMaterial, 'uActiveNode', activeNodeId ? 1 : 0);
      updateShaderUniform(brainMaterial, 'uHoverState', hoveredNodeId ? 1 : 0);
    }
  }, [activeNodeId, hoveredNodeId]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      // Update any responsive settings if needed
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  /**
   * Brain Model Component
   * Simplified brain geometry with shader materials
   */
  const BrainModel = () => {
    const brainGeometry = useMemo(() => {
      // Using icosahedron for brain-like shape - replace with actual brain model in production
      return new THREE.IcosahedronGeometry(4, 3);
    }, []);

    const brainMaterial = useMemo(() => {
      // Create custom brain shader material
      const material = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uScrollProgress: { value: 0 },
          uActiveNode: { value: 0 },
          uHoverState: { value: 0 },
          uColor: { value: new THREE.Color('#1E1B4B') },
          uGlowColor: { value: new THREE.Color('#4F46E5') }
        },
        vertexShader: `
          uniform float uTime;
          uniform float uScrollProgress;
          varying vec3 vNormal;
          varying vec3 vPosition;
          
          void main() {
            vNormal = normalize(normalMatrix * normal);
            vPosition = position;
            
            // Subtle pulsing animation
            float pulse = sin(uTime * 0.5) * 0.02;
            vec3 displaced = position + normal * pulse;
            
            // Scroll-based distortion
            float scrollWave = sin(uScrollProgress * 3.14159 * 2.0 + position.y) * 0.03;
            displaced += normal * scrollWave;
            
            gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform vec3 uGlowColor;
          uniform float uActiveNode;
          uniform float uHoverState;
          varying vec3 vNormal;
          varying vec3 vPosition;
          
          void main() {
            vec3 viewDir = normalize(-vPosition);
            float fresnel = 1.0 - max(dot(vNormal, viewDir), 0.0);
            fresnel = pow(fresnel, 2.0);
            
            // Base color with fresnel glow
            vec3 color = mix(uColor, uGlowColor, fresnel * 0.5);
            
            // Active node enhancement
            color += uGlowColor * uActiveNode * 0.3;
            
            // Hover enhancement
            color += uGlowColor * uHoverState * 0.2;
            
            // Alpha with edge glow
            float alpha = 0.8 + fresnel * 0.2;
            
            gl_FragColor = vec4(color, alpha);
          }
        `,
        transparent: true,
        side: THREE.DoubleSide
      });

      // Register with material manager
      materialManager.addMaterial('brain', material, { type: 'shader' });
      return material;
    }, [materialManager]);

    // Update brain shader uniforms each frame
    useFrame((state) => {
      if (brainRef.current?.material?.uniforms) {
        const { uniforms } = brainRef.current.material;
        uniforms.uTime.value = state.clock.elapsedTime;
        uniforms.uScrollProgress.value = scrollProgress;
        brainRef.current.material.needsUpdate = true;
      }
    });

    return (
      <mesh 
        ref={brainRef} 
        geometry={brainGeometry} 
        material={brainMaterial}
        position={[0, 0, 0]}
      >
        {/* Wireframe overlay for detail */}
        <mesh>
          <icosahedronGeometry args={[4.1, 1]} />
          <meshBasicMaterial 
            color="#4F46E5" 
            wireframe 
            transparent 
            opacity={0.1}
          />
        </mesh>
      </mesh>
    );
  };

  /**
   * Lighting setup for the scene
   */
  const SceneLighting = () => {
    return (
      <>
        <ambientLight intensity={0.3} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={0.8}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4F46E5" />
        <pointLight position={[10, 10, 10]} intensity={0.5} color="#F59E0B" />
      </>
    );
  };

  return (
    <div 
      ref={sceneContainerRef}
      style={{ 
        width: '100%', 
        height: '100vh', 
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <Canvas
        shadows
        camera={{ position: [0, 0, 15], fov: 60 }}
        style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)' }}
      >
        <PerspectiveCamera makeDefault position={[0, 0, 15]} />
        
        <OrbitControls
          enableZoom={true}
          enablePan={true}
          enableRotate={true}
          zoomSpeed={0.6}
          panSpeed={0.8}
          rotateSpeed={0.8}
          maxDistance={30}
          minDistance={5}
          autoRotate={false}
          autoRotateSpeed={0.5}
        />
        
        <SceneLighting />
        
        {/* Environment effects */}
        <Environment preset="city" />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade />
        
        {/* Fog for depth */}
        <fog attach="fog" args={['#0f172a', 10, 50]} />
        
        {/* Brain Model */}
        <BrainModel />
        
        {/* Node Clusters */}
        {clusters.map((cluster) => (
          <NodeCluster
            key={cluster.id}
            clusterId={cluster.id}
            clusterType={cluster.type}
            nodes={cluster.nodes}
            position={cluster.position}
            radius={cluster.radius}
            isActive={activeNodeId?.startsWith(cluster.id)}
            activeNodeId={activeNodeId}
            onNodeClick={handleNodeClick}
            onNodeHover={handleNodeHover}
            scrollProgress={scrollProgress}
            lenisScroll={lenisRef.current}
            brainRadius={4}
          />
        ))}
        
        {/* Grid helper for development */}
        {process.env.NODE_ENV === 'development' && (
          <gridHelper args={[30, 30, '#334155', '#1e293b']} />
        )}
      </Canvas>
      
      {/* UI Overlay */}
      <div style={{
        position: 'absolute',
        bottom: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        color: 'white',
        fontFamily: 'monospace',
        fontSize: '12px',
        opacity: 0.7,
        pointerEvents: 'none'
      }}>
        Scroll Progress: {(scrollProgress * 100).toFixed(1)}% | 
        Active: {activeNodeId || 'None'} | 
        Clusters: {clusters.length}
      </div>
    </div>
  );
};

export default BrainScene;