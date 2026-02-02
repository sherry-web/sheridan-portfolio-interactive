// src/components/NodeCluster.js
import React, { useRef, useEffect, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Node from './Node';
import { createNodeMaterial, createLineMaterial, hexToColor } from '../utils/materialHelpers';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * NodeCluster Component (Updated)
 * Groups multiple nodes into clusters (projects, moodboards, skills)
 * Handles scroll-triggered animations and cluster behavior
 * Updated to pass new props structure to Node.js components
 */
const NodeCluster = ({
  clusterId,
  clusterType = 'projects', // 'projects' | 'moodboards' | 'skills'
  nodes = [],
  position = [0, 0, 0],
  radius = 2.5,
  isActive = false,
  onNodeClick,
  onNodeHover,
  scrollProgress = 0,
  lenisScroll,
  brainRadius = 5,
  activeNodeId = null
}) => {
  const clusterRef = useRef();
  const nodesRef = useRef([]);
  const animationRef = useRef({ tl: null, connections: [] });
  const lineRefs = useRef([]);

  // Cluster configuration based on type
  const clusterConfig = useMemo(() => {
    const configs = {
      projects: {
        color: '#4F46E5', // Indigo
        pulseSpeed: 1.5,
        nodeScale: 1.2,
        spreadAngle: Math.PI / 3,
        rotationSpeed: 0.0003,
        pulseIntensity: 1.0
      },
      moodboards: {
        color: '#10B981', // Emerald
        pulseSpeed: 1.8,
        nodeScale: 1.1,
        spreadAngle: Math.PI / 4,
        rotationSpeed: 0.0005,
        pulseIntensity: 0.9
      },
      skills: {
        color: '#F59E0B', // Amber
        pulseSpeed: 2.0,
        nodeScale: 1.0,
        spreadAngle: Math.PI / 6,
        rotationSpeed: 0.0004,
        pulseIntensity: 0.8
      }
    };
    return configs[clusterType] || configs.projects;
  }, [clusterType]);

  // Calculate node positions in a spherical distribution around cluster center
  const calculateNodePositions = useMemo(() => {
    if (!nodes.length) return [];

    const positions = [];
    const angleStep = (2 * Math.PI) / nodes.length;
    const { spreadAngle } = clusterConfig;

    for (let i = 0; i < nodes.length; i++) {
      const phi = Math.acos(-1 + (2 * i) / nodes.length);
      const theta = Math.sqrt(nodes.length * Math.PI) * phi;
      
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);
      
      // Apply cluster-specific spread
      const spreadFactor = 0.7 + Math.random() * 0.3;
      positions.push({
        x: x * spreadFactor * Math.sin(spreadAngle * i),
        y: y * spreadFactor,
        z: z * spreadFactor * Math.cos(spreadAngle * i)
      });
    }

    return positions;
  }, [nodes.length, radius, clusterConfig]);

  // Initialize cluster material using materialHelpers.js
  const clusterMaterial = useMemo(() => {
    return createNodeMaterial({
      color: clusterConfig.color,
      transparent: true,
      opacity: 0.15,
      wireframe: false,
      emissive: true,
      emissiveIntensity: 0.1,
      shaderEffects: false // Simpler material for cluster center
    });
  }, [clusterConfig.color]);

  const clusterGeometry = useMemo(() => {
    return new THREE.SphereGeometry(radius * 0.3, 16, 16);
  }, [radius]);

  // Setup GSAP ScrollTrigger animations
  useEffect(() => {
    if (!clusterRef.current || !lenisScroll) return;

    // Create master timeline for cluster animations
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: `.cluster-${clusterId}`,
        start: 'top 80%',
        end: 'bottom 20%',
        scrub: 1,
        markers: process.env.NODE_ENV === 'development', // Show markers only in dev
        onUpdate: (self) => {
          // Sync with Lenis smooth scroll
          if (lenisScroll && typeof lenisScroll.emit === 'function') {
            lenisScroll.emit('clusterProgress', {
              clusterId,
              progress: self.progress,
              type: clusterType,
              nodeCount: nodes.length
            });
          }
        },
        onEnter: () => {
          if (lenisScroll && typeof lenisScroll.emit === 'function') {
            lenisScroll.emit('clusterEnter', { clusterId, clusterType });
          }
        },
        onLeaveBack: () => {
          if (lenisScroll && typeof lenisScroll.emit === 'function') {
            lenisScroll.emit('clusterLeave', { clusterId, clusterType });
          }
        }
      }
    });

    // Entrance animation
    tl.from(clusterRef.current.scale, {
      duration: 1,
      x: 0,
      y: 0,
      z: 0,
      ease: 'back.out(1.7)'
    });

    // Node reveal animation (staggered)
    if (nodesRef.current.length > 0) {
      tl.from(nodesRef.current.map(ref => ref?.current?.scale), {
        duration: 0.8,
        x: 0,
        y: 0,
        z: 0,
        stagger: 0.1,
        ease: 'power2.out'
      }, '-=0.5');
    }

    // Pulse animation loop for cluster center
    tl.to(clusterRef.current.scale, {
      duration: clusterConfig.pulseSpeed,
      x: 1.1,
      y: 1.1,
      z: 1.1,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut'
    }, '+=0.5');

    animationRef.current.tl = tl;

    return () => {
      tl.kill();
      ScrollTrigger.getAll().forEach(trigger => {
        if (trigger.trigger === `.cluster-${clusterId}`) {
          trigger.kill();
        }
      });
    };
  }, [clusterId, clusterType, clusterConfig.pulseSpeed, lenisScroll, nodes.length]);

  // Handle scroll progress updates
  useEffect(() => {
    if (!clusterRef.current || scrollProgress === undefined) return;

    // Rotate cluster based on scroll progress
    const rotationY = scrollProgress * Math.PI * 2;
    clusterRef.current.rotation.y = rotationY;

    // Adjust cluster position based on brain surface
    if (brainRadius > 0) {
      const angle = scrollProgress * Math.PI * 2;
      const distanceFromBrain = brainRadius + radius + 1;
      
      clusterRef.current.position.x = distanceFromBrain * Math.cos(angle);
      clusterRef.current.position.z = distanceFromBrain * Math.sin(angle);
      
      // Slight vertical bobbing
      clusterRef.current.position.y = position[1] + Math.sin(scrollProgress * Math.PI * 4) * 0.3;
    }

    // Animate connection lines based on scroll progress
    lineRefs.current.forEach((lineRef, index) => {
      if (lineRef?.current && lineRef.current.material) {
        const lineProgress = (scrollProgress + (index / lineRefs.current.length)) % 1;
        const opacity = 0.1 + Math.sin(lineProgress * Math.PI) * 0.15;
        lineRef.current.material.opacity = Math.max(0.05, opacity);
        lineRef.current.material.needsUpdate = true;
      }
    });
  }, [scrollProgress, brainRadius, radius, position]);

  // Handle cluster activation
  useEffect(() => {
    if (!clusterRef.current) return;

    if (isActive) {
      // Expand cluster when active
      gsap.to(clusterRef.current.scale, {
        duration: 0.8,
        x: 1.3,
        y: 1.3,
        z: 1.3,
        ease: 'elastic.out(1, 0.5)'
      });

      // Highlight connection lines
      lineRefs.current.forEach(lineRef => {
        if (lineRef?.current && lineRef.current.material) {
          gsap.to(lineRef.current.material, {
            duration: 0.5,
            opacity: 0.4,
            ease: 'power2.out'
          });
        }
      });
    } else {
      // Return to normal state
      gsap.to(clusterRef.current.scale, {
        duration: 0.5,
        x: 1,
        y: 1,
        z: 1,
        ease: 'power2.out'
      });

      // Reset connection lines
      lineRefs.current.forEach(lineRef => {
        if (lineRef?.current && lineRef.current.material) {
          gsap.to(lineRef.current.material, {
            duration: 0.3,
            opacity: 0.2,
            ease: 'power2.out'
          });
        }
      });
    }
  }, [isActive]);

  // Create connection lines between nodes using materialHelpers.js
  const connectionLines = useMemo(() => {
    if (calculateNodePositions.length < 2) return [];

    const lines = [];
    
    for (let i = 0; i < calculateNodePositions.length; i++) {
      const nextIndex = (i + 1) % calculateNodePositions.length;
      const pos1 = calculateNodePositions[i];
      const pos2 = calculateNodePositions[nextIndex];

      const points = [];
      points.push(new THREE.Vector3(pos1.x, pos1.y, pos1.z));
      points.push(new THREE.Vector3(pos2.x, pos2.y, pos2.z));

      const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
      
      lines.push({
        geometry: lineGeometry,
        key: `connection-${clusterId}-${i}`
      });
    }

    return lines;
  }, [calculateNodePositions, clusterId]);

  // Node click handler with cluster context
  const handleNodeClick = useCallback((nodeData, nodeId) => {
    if (onNodeClick) {
      onNodeClick({
        ...nodeData,
        clusterId,
        clusterType,
        nodeId
      });
    }
  }, [onNodeClick, clusterId, clusterType]);

  // Node hover handler with cluster context
  const handleNodeHover = useCallback(({ nodeId, nodeData, isHovering, event }) => {
    if (onNodeHover) {
      onNodeHover({
        nodeId,
        nodeData: {
          ...nodeData,
          clusterId,
          clusterType
        },
        isHovering,
        event,
        clusterId,
        clusterType
      });
    }

    // Visual feedback on cluster when nodes are hovered
    if (clusterRef.current) {
      if (isHovering) {
        gsap.to(clusterRef.current.scale, {
          duration: 0.3,
          x: 1.15,
          y: 1.15,
          z: 1.15,
          ease: 'back.out(1.7)'
        });
      } else {
        gsap.to(clusterRef.current.scale, {
          duration: 0.3,
          x: isActive ? 1.3 : 1,
          y: isActive ? 1.3 : 1,
          z: isActive ? 1.3 : 1,
          ease: 'power2.out'
        });
      }
    }
  }, [onNodeHover, clusterId, clusterType, isActive]);

  return (
    <group 
      ref={clusterRef}
      position={position}
      className={`cluster-${clusterId}`}
      userData={{ 
        clusterId, 
        type: clusterType, 
        isActive,
        nodeCount: nodes.length 
      }}
    >
      {/* Cluster center sphere */}
      <mesh geometry={clusterGeometry} material={clusterMaterial}>
        {/* Optional: Add glow effect with custom shader */}
        {process.env.NODE_ENV === 'development' && (
          <meshBasicMaterial color={clusterConfig.color} wireframe />
        )}
      </mesh>

      {/* Connection lines between nodes */}
      {connectionLines.map((line, index) => {
        return (
          <line
            key={line.key}
            ref={el => {
              lineRefs.current[index] = el;
            }}
            geometry={line.geometry}
          >
            <lineMaterial
              color={clusterConfig.color}
              transparent={true}
              opacity={0.2}
              linewidth={1}
              dashed={false}
            />
          </line>
        );
      })}

      {/* Individual nodes with updated props structure */}
      {nodes.map((node, index) => {
        const nodePos = calculateNodePositions[index] || { x: 0, y: 0, z: 0 };
        const nodeId = node.id || `${clusterId}-node-${index}`;
        const isNodeActive = activeNodeId === nodeId;
        
        // Calculate individual node scroll progress for staggered effects
        const nodeScrollProgress = (scrollProgress + (index / nodes.length)) % 1;
        
        return (
          <Node
            key={nodeId}
            ref={el => {
              nodesRef.current[index] = el;
            }}
            nodeId={nodeId}
            position={[nodePos.x, nodePos.y, nodePos.z]}
            scale={clusterConfig.nodeScale}
            color={node.color || clusterConfig.color}
            pulseIntensity={clusterConfig.pulseIntensity}
            nodeData={{
              ...node,
              clusterId,
              clusterType,
              indexInCluster: index,
              totalNodesInCluster: nodes.length,
              positionInCluster: {
                x: nodePos.x,
                y: nodePos.y,
                z: nodePos.z
              }
            }}
            clusterType={clusterType}
            isActive={isNodeActive}
            isHovered={false} // Managed by parent/hover system
            scrollProgress={nodeScrollProgress}
            lenisScroll={lenisScroll}
            onClick={(eventData) => handleNodeClick(node, nodeId)}
            onHover={handleNodeHover}
            content={node.content || node.title || `Node ${index + 1}`}
          />
        );
      })}
    </group>
  );
};

// Add React.memo for performance optimization
export default React.memo(NodeCluster, (prevProps, nextProps) => {
  // Custom comparison to prevent unnecessary re-renders
  return (
    prevProps.isActive === nextProps.isActive &&
    prevProps.scrollProgress === nextProps.scrollProgress &&
    prevProps.activeNodeId === nextProps.activeNodeId &&
    prevProps.nodes.length === nextProps.nodes.length &&
    JSON.stringify(prevProps.position) === JSON.stringify(nextProps.position) &&
    JSON.stringify(prevProps.nodes) === JSON.stringify(nextProps.nodes)
  );
});