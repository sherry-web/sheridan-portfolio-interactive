// src/components/Node.js
import React, { useRef, useEffect, useMemo, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  createNodeMaterial,
  hexToColor,
  updateShaderUniform,
  createPulseAnimation,
  getCachedMaterial,
  animateMaterial
} from '../utils/materialHelpers';

gsap.registerPlugin(ScrollTrigger);

/**
 * Interactive 3D Node Component
 * Uses materialHelpers.js for consistent material creation and animation
 * Compatible with NodeCluster.js and BrainScene.js
 */
const Node = React.forwardRef((props, ref) => {
  const {
    nodeId = 'node-default',
    position = [0, 0, 0],
    scale = 1,
    color = '#F9AAAD',
    content = 'Node Content',
    onClick,
    onHover,
    scrollProgress = 0,
    lenisScroll,
    nodeData = {},
    isActive = false,
    isHovered = false,
    pulseIntensity = 1.0,
    clusterType = 'default'
  } = props;

  const meshRef = useRef();
  const materialRef = useRef();
  const animationRef = useRef({
    pulseAnimation: null,
    hoverAnimation: null,
    scrollAnimation: null
  });

  // Combined ref forwarding for external access
  useEffect(() => {
    if (ref) {
      if (typeof ref === 'function') {
        ref(meshRef.current);
      } else {
        ref.current = meshRef.current;
      }
    }
  }, [ref]);

  // Generate cache key for material reuse based on node properties
  const materialCacheKey = useMemo(() => {
    return `node-${nodeId}-${color}-${clusterType}-${pulseIntensity}`;
  }, [nodeId, color, clusterType, pulseIntensity]);

  // Create or retrieve cached material using materialHelpers.js
  const nodeMaterial = useMemo(() => {
    return getCachedMaterial(materialCacheKey, () => {
      const material = createNodeMaterial({
        color,
        opacity: 0.9,
        transparent: true,
        metalness: 0.2,
        roughness: 0.5,
        emissive: true,
        emissiveColor: color,
        emissiveIntensity: 0.3,
        shaderEffects: true,
        pulseIntensity,
        type: 'standard'
      });

      // Store reference for animation updates
      materialRef.current = material;
      return material;
    });
  }, [materialCacheKey, color, pulseIntensity]);

  // Initialize pulse animation using materialHelpers.js
  useEffect(() => {
    if (!materialRef.current) return;

    const pulseAnim = createPulseAnimation(materialRef.current, {
      intensity: 0.15 * pulseIntensity,
      speed: 2,
      startImmediately: true
    });

    animationRef.current.pulseAnimation = pulseAnim;

    return () => {
      if (pulseAnim.stop) {
        pulseAnim.stop();
      }
    };
  }, [pulseIntensity]);

  // Handle active state changes
  useEffect(() => {
    if (!materialRef.current || !meshRef.current) return;

    if (isActive) {
      // Scale up and enhance glow when active
      gsap.to(meshRef.current.scale, {
        duration: 0.5,
        x: scale * 1.3,
        y: scale * 1.3,
        z: scale * 1.3,
        ease: 'elastic.out(1, 0.5)'
      });

      // Update shader uniform for active state
      updateShaderUniform(materialRef.current, 'uActiveState', 1);
      
      // Increase emissive intensity
      animateMaterial(materialRef.current, {
        emissiveIntensity: 0.8
      }, {
        duration: 0.3,
        ease: 'power2.out'
      });
    } else {
      // Return to normal state
      gsap.to(meshRef.current.scale, {
        duration: 0.3,
        x: scale,
        y: scale,
        z: scale,
        ease: 'power2.out'
      });

      updateShaderUniform(materialRef.current, 'uActiveState', 0);
      
      animateMaterial(materialRef.current, {
        emissiveIntensity: 0.3
      }, {
        duration: 0.3,
        ease: 'power2.out'
      });
    }
  }, [isActive, scale]);

  // Handle hover state changes
  useEffect(() => {
    if (!materialRef.current || !meshRef.current) return;

    if (isHovered) {
      // Subtle hover effect
      gsap.to(meshRef.current.scale, {
        duration: 0.2,
        x: scale * 1.1,
        y: scale * 1.1,
        z: scale * 1.1,
        ease: 'back.out(1.7)'
      });

      updateShaderUniform(materialRef.current, 'uHoverState', 1);
      
      // Enhanced glow on hover
      animateMaterial(materialRef.current, {
        opacity: 1,
        emissiveIntensity: 0.6
      }, {
        duration: 0.2
      });
    } else {
      gsap.to(meshRef.current.scale, {
        duration: 0.2,
        x: scale,
        y: scale,
        z: scale,
        ease: 'power2.out'
      });

      updateShaderUniform(materialRef.current, 'uHoverState', 0);
      
      animateMaterial(materialRef.current, {
        opacity: 0.9,
        emissiveIntensity: 0.3
      }, {
        duration: 0.2
      });
    }
  }, [isHovered, scale]);

  // Update shader uniforms based on scroll progress
  useEffect(() => {
    if (!materialRef.current || scrollProgress === undefined) return;

    // Update scroll progress uniform for shader effects
    updateShaderUniform(materialRef.current, 'uScrollProgress', scrollProgress);

    // Subtle rotation based on scroll
    if (meshRef.current) {
      const rotationY = scrollProgress * Math.PI * 2;
      meshRef.current.rotation.y = rotationY * 0.5;
      
      // Float animation with scroll
      const floatOffset = Math.sin(scrollProgress * Math.PI * 4) * 0.1;
      meshRef.current.position.y = position[1] + floatOffset;
    }
  }, [scrollProgress, position]);

  // Scroll-triggered reveal animation using GSAP ScrollTrigger
  useEffect(() => {
    if (!meshRef.current) return;

    const scrollTriggerConfig = {
      trigger: meshRef.current,
      start: 'top 80%',
      end: 'top 60%',
      toggleActions: 'play none none reverse',
      markers: process.env.NODE_ENV === 'development',
      onEnter: () => {
        // Emit event for Lenis scroll sync if available
        if (lenisScroll && typeof lenisScroll.emit === 'function') {
          lenisScroll.emit('nodeEnter', { nodeId, nodeData });
        }
      },
      onLeaveBack: () => {
        if (lenisScroll && typeof lenisScroll.emit === 'function') {
          lenisScroll.emit('nodeLeave', { nodeId, nodeData });
        }
      }
    };

    // Scale animation on scroll
    animationRef.current.scrollAnimation = gsap.fromTo(
      meshRef.current.scale,
      { x: 0, y: 0, z: 0 },
      {
        x: scale,
        y: scale,
        z: scale,
        scrollTrigger: scrollTriggerConfig,
        duration: 0.8,
        ease: 'back.out(1.7)'
      }
    );

    // Fade in material on scroll
    if (materialRef.current) {
      gsap.fromTo(
        materialRef.current,
        { opacity: 0 },
        {
          opacity: 0.9,
          scrollTrigger: {
            ...scrollTriggerConfig,
            start: 'top 75%',
            end: 'top 65%'
          },
          duration: 0.6,
          ease: 'power2.out',
          onUpdate: () => {
            materialRef.current.needsUpdate = true;
          }
        }
      );
    }

    return () => {
      // Clean up ScrollTrigger instances
      ScrollTrigger.getAll().forEach(trigger => {
        if (trigger.trigger === meshRef.current) {
          trigger.kill();
        }
      });
    };
  }, [nodeId, nodeData, scale, lenisScroll]);

  // Update time uniform in shader for animations
  useFrame((state) => {
    if (!materialRef.current || !materialRef.current.uniforms) return;

    // Update time uniform for shader animations
    updateShaderUniform(materialRef.current, 'uTime', state.clock.elapsedTime);

    // Update pulse animation if active
    if (animationRef.current.pulseAnimation) {
      animationRef.current.pulseAnimation.update(state.clock.getDelta());
    }

    // Gentle floating animation
    if (meshRef.current) {
      const floatTime = state.clock.elapsedTime * 0.5;
      meshRef.current.position.y = position[1] + Math.sin(floatTime) * 0.05;
      
      // Subtle continuous rotation
      meshRef.current.rotation.x += 0.001;
      meshRef.current.rotation.y += 0.002;
    }
  });

  // Event handlers
  const handleClick = useCallback((event) => {
    event.stopPropagation();
    
    if (onClick) {
      onClick({ nodeId, nodeData, event });
    }
  }, [nodeId, nodeData, onClick]);

  const handlePointerOver = useCallback((event) => {
    event.stopPropagation();
    
    if (onHover) {
      onHover({ nodeId, nodeData, isHovering: true, event });
    }
    
    // Visual feedback
    document.body.style.cursor = 'pointer';
  }, [nodeId, nodeData, onHover]);

  const handlePointerOut = useCallback((event) => {
    event.stopPropagation();
    
    if (onHover) {
      onHover({ nodeId, nodeData, isHovering: false, event });
    }
    
    document.body.style.cursor = 'default';
  }, [nodeId, nodeData, onHover]);

  return (
    <mesh
      ref={meshRef}
      position={position}
      scale={scale}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      userData={{
        nodeId,
        nodeData,
        clusterType,
        type: 'node'
      }}
    >
      <sphereGeometry args={[0.1, 32, 32]} />
      <primitive object={nodeMaterial} attach="material" />
      
      {/* Optional debug helper in development */}
      {process.env.NODE_ENV === 'development' && (
        <mesh scale={1.2} visible={false}>
          <sphereGeometry args={[0.12, 8, 8]} />
          <meshBasicMaterial wireframe color="#ff0000" opacity={0.3} transparent />
        </mesh>
      )}
    </mesh>
  );
});

// Add display name for React DevTools
Node.displayName = 'Node';

export default React.memo(Node, (prevProps, nextProps) => {
  // Custom comparison to prevent unnecessary re-renders
  return (
    prevProps.isActive === nextProps.isActive &&
    prevProps.isHovered === nextProps.isHovered &&
    prevProps.scrollProgress === nextProps.scrollProgress &&
    prevProps.scale === nextProps.scale &&
    JSON.stringify(prevProps.position) === JSON.stringify(nextProps.position) &&
    prevProps.color === nextProps.color &&
    prevProps.nodeId === nextProps.nodeId
  );
});