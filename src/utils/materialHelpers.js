// src/utils/materialHelpers.js
import * as THREE from 'three';
import { gsap } from 'gsap';

/**
 * Material Utilities for Sheridan Portfolio Interactive
 * Centralized material creation and management for 3D nodes, clusters, and effects
 */

// ==================== COLOR CONVERSION UTILITIES ====================

/**
 * Convert hex color string to THREE.Color
 * @param {string} hex - Hex color string (e.g., '#4F46E5', '4F46E5', '#4f4')
 * @returns {THREE.Color} THREE.Color instance
 */
export const hexToColor = (hex) => {
  return new THREE.Color(hex);
};

/**
 * Convert hex color string to normalized RGB array [r, g, b] (0-1)
 * @param {string} hex - Hex color string
 * @returns {number[]} RGB values array normalized to 0-1
 */
export const hexToRgb = (hex) => {
  const color = new THREE.Color(hex);
  return [color.r, color.g, color.b];
};

/**
 * Convert hex color string to RGB object with 0-255 values
 * @param {string} hex - Hex color string
 * @returns {Object} RGB object with r, g, b properties (0-255)
 */
export const hexToRgbObject = (hex) => {
  const color = new THREE.Color(hex);
  return {
    r: Math.round(color.r * 255),
    g: Math.round(color.g * 255),
    b: Math.round(color.b * 255)
  };
};

/**
 * Create gradient color between two hex colors
 * @param {string} startHex - Start color hex
 * @param {string} endHex - End color hex
 * @param {number} factor - Interpolation factor (0-1)
 * @returns {string} Interpolated hex color
 */
export const interpolateColor = (startHex, endHex, factor) => {
  const startColor = hexToColor(startHex);
  const endColor = hexToColor(endHex);
  
  const r = startColor.r + (endColor.r - startColor.r) * factor;
  const g = startColor.g + (endColor.g - startColor.g) * factor;
  const b = startColor.b + (endColor.b - startColor.b) * factor;
  
  const result = new THREE.Color(r, g, b);
  return `#${result.getHexString()}`;
};

// ==================== MATERIAL CREATION UTILITIES ====================

/**
 * Create a node material with configurable properties
 * Optimized for performance and visual appeal
 * @param {Object} options - Material configuration
 * @returns {THREE.Material} Configured Three.js material
 */
export const createNodeMaterial = (options = {}) => {
  const {
    color = '#4F46E5',
    opacity = 1.0,
    transparent = true,
    wireframe = false,
    metalness = 0.1,
    roughness = 0.8,
    emissive = false,
    emissiveColor = color,
    emissiveIntensity = 0.2,
    type = 'standard',
    shaderEffects = true,
    pulseIntensity = 1.0
  } = options;

  const baseColor = hexToColor(color);
  const emissiveColorObj = hexToColor(emissiveColor);

  // Use custom shader material for advanced effects if enabled
  if (shaderEffects && type !== 'basic') {
    return createAdvancedNodeMaterial({
      baseColor,
      opacity,
      transparent,
      emissive,
      emissiveColor: emissiveColorObj,
      emissiveIntensity,
      pulseIntensity
    });
  }

  // Fallback to standard Three.js materials
  switch (type) {
    case 'basic':
      return new THREE.MeshBasicMaterial({
        color: baseColor,
        transparent,
        opacity,
        wireframe
      });

    case 'phong':
      return new THREE.MeshPhongMaterial({
        color: baseColor,
        transparent,
        opacity,
        wireframe,
        shininess: 100,
        specular: new THREE.Color(0x111111)
      });

    case 'standard':
    default:
      const material = new THREE.MeshStandardMaterial({
        color: baseColor,
        transparent,
        opacity,
        wireframe,
        metalness,
        roughness
      });

      if (emissive) {
        material.emissive = emissiveColorObj;
        material.emissiveIntensity = emissiveIntensity;
      }

      return material;
  }
};

/**
 * Create an advanced shader material for nodes with custom effects
 * @param {Object} params - Shader parameters
 * @returns {THREE.ShaderMaterial} Custom shader material
 */
const createAdvancedNodeMaterial = (params) => {
  const {
    baseColor,
    opacity = 1.0,
    transparent = true,
    emissive = false,
    emissiveColor = new THREE.Color(0x000000),
    emissiveIntensity = 0.2,
    pulseIntensity = 1.0
  } = params;

  // Vertex shader for animations and effects
  const vertexShader = `
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUv;
    
    uniform float uTime;
    uniform float uPulseIntensity;
    uniform float uScrollProgress;
    uniform float uHoverState;
    
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      vUv = uv;
      
      // Subtle pulse animation
      float pulse = sin(uTime * 2.0 + position.y * 2.0) * 0.015 * uPulseIntensity;
      
      // Hover effect displacement
      float hoverEffect = uHoverState * 0.1 * sin(uTime * 5.0 + position.x);
      
      // Scroll-based distortion
      float scrollWave = sin(uScrollProgress * 3.14159 * 3.0 + position.z) * 0.005;
      
      vec3 displacedPosition = position + normal * (pulse + hoverEffect + scrollWave);
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(displacedPosition, 1.0);
    }
  `;

  // Fragment shader with visual effects
  const fragmentShader = `
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUv;
    
    uniform vec3 uColor;
    uniform float uOpacity;
    uniform float uTime;
    uniform float uGlowIntensity;
    uniform float uScrollProgress;
    uniform float uActiveState;
    uniform vec3 uEmissiveColor;
    uniform float uEmissiveIntensity;
    uniform bool uEmissive;
    
    void main() {
      // Fresnel effect for edge glow
      vec3 viewDirection = normalize(-vPosition);
      float fresnel = 1.0 - max(dot(vNormal, viewDirection), 0.0);
      fresnel = pow(fresnel, 1.5);
      
      // Pulsing core
      float pulse = sin(uTime * 3.0) * 0.5 + 0.5;
      float innerGlow = fresnel * uGlowIntensity * (1.0 + pulse * 0.2);
      
      // Active state enhancement
      float activeGlow = uActiveState * 0.4;
      
      // Scroll-based color variation
      float scrollEffect = sin(uScrollProgress * 3.14159 * 4.0) * 0.05;
      vec3 scrollColor = uColor * (0.95 + scrollEffect);
      
      // Combine colors
      vec3 finalColor = scrollColor + vec3(innerGlow) + activeGlow;
      
      // Add emissive contribution
      if (uEmissive) {
        finalColor += uEmissiveColor * uEmissiveIntensity * (0.5 + pulse * 0.5);
      }
      
      // Alpha with edge enhancement
      float edgeAlpha = smoothstep(0.2, 0.8, fresnel);
      float finalAlpha = uOpacity * (0.8 + edgeAlpha * 0.2);
      
      // Output
      gl_FragColor = vec4(finalColor, finalAlpha);
    }
  `;

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: baseColor },
      uOpacity: { value: opacity },
      uTime: { value: 0 },
      uGlowIntensity: { value: 0.25 },
      uPulseIntensity: { value: pulseIntensity },
      uScrollProgress: { value: 0 },
      uActiveState: { value: 0 },
      uHoverState: { value: 0 },
      uEmissiveColor: { value: emissiveColor },
      uEmissiveIntensity: { value: emissiveIntensity },
      uEmissive: { value: emissive }
    },
    vertexShader,
    fragmentShader,
    transparent,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    depthWrite: true
  });

  return material;
};

/**
 * Create line material for connections between nodes
 * @param {Object} options - Line material options
 * @returns {THREE.LineBasicMaterial|THREE.LineDashedMaterial} Line material
 */
export const createLineMaterial = (options = {}) => {
  const {
    color = '#4F46E5',
    opacity = 0.3,
    lineWidth = 1,
    dashed = false,
    dashSize = 0.1,
    gapSize = 0.05,
    animate = false
  } = options;

  const lineColor = hexToColor(color);

  if (dashed && THREE.LineDashedMaterial) {
    const material = new THREE.LineDashedMaterial({
      color: lineColor,
      transparent: true,
      opacity,
      linewidth: lineWidth,
      dashSize,
      gapSize
    });

    if (animate) {
      material.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = { value: 0 };
        shader.uniforms.uSpeed = { value: 1.0 };
        
        // Add time uniform to vertex shader for animation
        shader.vertexShader = `
          uniform float uTime;
          uniform float uSpeed;
          ${shader.vertexShader}
        `.replace(
          '#include <begin_vertex>',
          `
          #include <begin_vertex>
          // Animate dash offset
          float dashOffset = uTime * uSpeed;
          vLineDistance += dashOffset;
          `
        );
      };
    }

    return material;
  }

  return new THREE.LineBasicMaterial({
    color: lineColor,
    transparent: true,
    opacity,
    linewidth: lineWidth
  });
};

// ==================== MATERIAL MANAGEMENT ====================

/**
 * Material cache to reuse materials and improve performance
 */
const materialCache = new Map();

/**
 * Get or create a cached material
 * @param {string} cacheKey - Unique key for the material
 * @param {Function} createMaterial - Function to create material if not cached
 * @returns {THREE.Material} Cached or newly created material
 */
export const getCachedMaterial = (cacheKey, createMaterial) => {
  if (materialCache.has(cacheKey)) {
    return materialCache.get(cacheKey);
  }
  
  const material = createMaterial();
  materialCache.set(cacheKey, material);
  return material;
};

/**
 * Update shader uniform on a material
 * @param {THREE.ShaderMaterial} material - Material to update
 * @param {string} uniformName - Name of the uniform
 * @param {*} value - New value
 */
export const updateShaderUniform = (material, uniformName, value) => {
  if (material.uniforms && material.uniforms[uniformName]) {
    material.uniforms[uniformName].value = value;
    material.needsUpdate = true;
  }
};

/**
 * Animate material properties with GSAP
 * @param {THREE.Material} material - Material to animate
 * @param {Object} target - Target properties
 * @param {Object} options - GSAP options
 * @returns {gsap.core.Tween} GSAP animation
 */
export const animateMaterial = (material, target, options = {}) => {
  const defaults = {
    duration: 1,
    ease: 'power2.out',
    onUpdate: () => {
      if (material.uniforms) {
        material.uniformsNeedUpdate = true;
      }
      material.needsUpdate = true;
    }
  };

  return gsap.to(material, {
    ...defaults,
    ...options,
    ...target
  });
};

/**
 * Create a pulsing animation for a material
 * @param {THREE.Material} material - Material to animate
 * @param {Object} options - Pulsing options
 * @returns {Object} Animation controls
 */
export const createPulseAnimation = (material, options = {}) => {
  const {
    intensity = 0.1,
    speed = 2,
    startImmediately = true
  } = options;

  let animation = null;
  let time = 0;

  const update = (delta) => {
    if (!material.uniforms) return;
    
    time += delta * speed;
    const pulse = Math.sin(time) * intensity;
    
    if (material.uniforms.uPulseIntensity) {
      material.uniforms.uPulseIntensity.value = 1 + pulse;
    }
    
    if (material.uniforms.uGlowIntensity) {
      material.uniforms.uGlowIntensity.value = 0.25 + pulse * 0.1;
    }
    
    material.needsUpdate = true;
  };

  const start = () => {
    animation = { update };
  };

  const stop = () => {
    animation = null;
    if (material.uniforms.uPulseIntensity) {
      material.uniforms.uPulseIntensity.value = 1;
    }
    material.needsUpdate = true;
  };

  if (startImmediately) {
    start();
  }

  return { start, stop, update: (delta) => animation?.update(delta) };
};

/**
 * Clean up and dispose materials
 * @param {THREE.Material|THREE.Material[]} materials - Material(s) to dispose
 */
export const disposeMaterial = (materials) => {
  const materialArray = Array.isArray(materials) ? materials : [materials];
  
  materialArray.forEach(material => {
    if (material) {
      // Dispose of textures
      if (material.map) material.map.dispose();
      if (material.normalMap) material.normalMap.dispose();
      if (material.roughnessMap) material.roughnessMap.dispose();
      if (material.metalnessMap) material.metalnessMap.dispose();
      if (material.emissiveMap) material.emissiveMap.dispose();
      
      // Dispose of material
      material.dispose();
    }
  });
};

// ==================== EXPORT DEFAULT ====================

export default {
  hexToColor,
  hexToRgb,
  hexToRgbObject,
  interpolateColor,
  createNodeMaterial,
  createLineMaterial,
  getCachedMaterial,
  updateShaderUniform,
  animateMaterial,
  createPulseAnimation,
  disposeMaterial
};