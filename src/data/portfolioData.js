// src/data/portfolioData.js

/**
 * Sheridan Portfolio Interactive - Central Data Store
 * 
 * Structured portfolio content data for NodeCluster.js and BrainScene.js
 * 
 * Data Structure:
 * - Clusters: groups of related nodes (projects, skills, moodboards)
 * - Nodes: individual portfolio items within clusters
 * 
 * Each cluster includes:
 * - id: unique identifier
 * - type: 'projects', 'skills', or 'moodboards'
 * - position: 3D coordinates [x, y, z]
 * - radius: cluster sphere radius
 * - nodes: array of node objects
 * 
 * Each node includes:
 * - id: unique identifier
 * - title: display title
 * - description: detailed description
 * - color: hex color for visual styling
 * - icon: optional icon/image reference
 * - tags: array of tags/categories
 * - metadata: additional data for detail views
 * - content: full content for detail panels
 */

// Helper function to generate placeholder image paths
const getAssetPath = (type, filename) => {
  return `/assets/${type}/${filename}`;
};

/**
 * PORTFOLIO DATA STORE
 * 
 * This is sample data for development/testing.
 * In production, replace with actual portfolio content or API integration.
 */
export const portfolioData = {
  // ==================== PROJECTS CLUSTER ====================
  projects: {
    id: 'projects-cluster',
    type: 'projects',
    title: 'Featured Projects',
    description: 'Interactive web applications and digital experiences',
    position: [0, 2, -8],  // [x, y, z] coordinates
    radius: 3.2,
    color: '#4F46E5',  // Indigo
    nodes: [
      {
        id: 'project-1',
        title: 'NeuroCommerce Platform',
        subtitle: 'AI-Powered E-Commerce',
        description: 'Full-stack e-commerce solution with neural recommendation engine',
        color: '#4F46E5',
        icon: getAssetPath('images', 'neurocommerce.png'),
        tags: ['React', 'Node.js', 'TensorFlow.js', 'Three.js'],
        year: 2024,
        status: 'Completed',
        featured: true,
        content: {
          overview: 'An intelligent e-commerce platform that uses machine learning to provide personalized shopping experiences. Features real-time product recommendations based on user behavior analysis.',
          features: [
            'Real-time neural recommendations',
            '3D product visualization',
            'Voice-assisted shopping',
            'AR try-on capabilities',
            'Blockchain payment integration'
          ],
          technologies: ['React 18', 'Node.js', 'Three.js', 'TensorFlow.js', 'WebGL', 'WebRTC'],
          links: {
            demo: 'https://demo.neurocommerce.app',
            github: 'https://github.com/sheridan/neurocommerce',
            caseStudy: '/case-studies/neurocommerce'
          },
          images: [
            getAssetPath('images', 'project1-1.png'),
            getAssetPath('images', 'project1-2.png'),
            getAssetPath('images', 'project1-3.png')
          ]
        }
      },
      {
        id: 'project-2',
        title: 'HealthSync Dashboard',
        subtitle: 'Real-Time Patient Monitoring',
        description: 'Healthcare dashboard for real-time patient data visualization and analytics',
        color: '#7C3AED',
        icon: getAssetPath('images', 'healthsync.png'),
        tags: ['Vue.js', 'D3.js', 'WebSockets', 'Medical'],
        year: 2023,
        status: 'Live',
        featured: true,
        content: {
          overview: 'A real-time patient monitoring system used by hospitals to track vital signs and generate predictive analytics for early intervention.',
          features: [
            'Real-time vital sign monitoring',
            'Predictive analytics dashboard',
            'HIPAA-compliant data handling',
            'Multi-hospital scalability',
            'Emergency alert system'
          ],
          technologies: ['Vue 3', 'D3.js', 'WebSockets', 'Python Flask', 'PostgreSQL', 'Redis'],
          links: {
            demo: null, // Protected healthcare system
            github: 'https://github.com/sheridan/healthsync',
            caseStudy: '/case-studies/healthsync'
          },
          images: [
            getAssetPath('images', 'project2-1.png'),
            getAssetPath('images', 'project2-2.png')
          ]
        }
      },
      {
        id: 'project-3',
        title: 'Atlas Travel Assistant',
        subtitle: 'AI-Powered Travel Planner',
        description: 'Interactive travel planning app with AR navigation and AI recommendations',
        color: '#6366F1',
        icon: getAssetPath('images', 'atlas.png'),
        tags: ['React Native', 'AR', 'GPT-4', 'Maps'],
        year: 2024,
        status: 'In Development',
        featured: false,
        content: {
          overview: 'A comprehensive travel assistant that combines AR navigation with AI-powered itinerary planning and real-time translation.',
          features: [
            'AR-powered navigation',
            'AI itinerary generator',
            'Real-time translation',
            'Local experience booking',
            'Travel community features'
          ],
          technologies: ['React Native', 'ARKit', 'OpenAI API', 'Google Maps', 'Firebase'],
          links: {
            demo: 'https://atlas-travel.app',
            github: 'https://github.com/sheridan/atlas',
            caseStudy: '/case-studies/atlas'
          },
          images: [
            getAssetPath('images', 'project3-1.png'),
            getAssetPath('images', 'project3-2.png')
          ]
        }
      },
      {
        id: 'project-4',
        title: 'Quantum Finance Interface',
        subtitle: 'Blockchain Trading Platform',
        description: 'Advanced trading interface with quantum-resistant blockchain technology',
        color: '#8B5CF6',
        icon: getAssetPath('images', 'quantum-finance.png'),
        tags: ['TypeScript', 'Blockchain', 'Web3', 'Security'],
        year: 2023,
        status: 'Completed',
        featured: false,
        content: {
          overview: 'A secure trading platform leveraging quantum-resistant cryptography for next-generation financial transactions.',
          features: [
            'Quantum-resistant encryption',
            'Real-time market visualization',
            'AI trading assistant',
            'Multi-wallet support',
            'Regulatory compliance tools'
          ],
          technologies: ['TypeScript', 'Solidity', 'Web3.js', 'Three.js', 'Post-Quantum Crypto'],
          links: {
            demo: 'https://quantumfinance.io/demo',
            github: null, // Proprietary
            caseStudy: '/case-studies/quantum-finance'
          },
          images: [
            getAssetPath('images', 'project4-1.png'),
            getAssetPath('images', 'project4-2.png')
          ]
        }
      }
    ]
  },

  // ==================== SKILLS CLUSTER ====================
  skills: {
    id: 'skills-cluster',
    type: 'skills',
    title: 'Technical Skills',
    description: 'Technologies, frameworks, and methodologies',
    position: [-6, 0, -4],
    radius: 2.8,
    color: '#F59E0B',  // Amber
    nodes: [
      {
        id: 'skill-1',
        title: 'React Ecosystem',
        subtitle: 'Frontend Development',
        description: 'Advanced React patterns, state management, and performance optimization',
        color: '#F59E0B',
        icon: getAssetPath('nodes', 'react-node.png'),
        tags: ['React', 'Redux', 'Context API', 'Hooks'],
        proficiency: 95,
        years: 5,
        content: {
          expertise: [
            'React 18 with Concurrent Features',
            'State Management (Redux, Zustand, Context)',
            'Server Components & Suspense',
            'Performance Optimization',
            'Testing (Jest, React Testing Library)'
          ],
          notableProjects: ['NeuroCommerce', 'Atlas Travel', 'Portfolio Interactive'],
          certifications: [
            'React Advanced Patterns',
            'Performance Optimization Masterclass',
            'Testing React Applications'
          ]
        }
      },
      {
        id: 'skill-2',
        title: '3D & WebGL',
        subtitle: 'Interactive Visualizations',
        description: 'Three.js, WebGL, and interactive 3D experiences',
        color: '#D97706',
        icon: getAssetPath('nodes', 'threejs-node.png'),
        tags: ['Three.js', 'WebGL', 'GLSL', 'Shaders'],
        proficiency: 90,
        years: 4,
        content: {
          expertise: [
            'Three.js & React Three Fiber',
            'Custom Shader Development',
            '3D Model Optimization',
            'Physics Simulations',
            'WebXR & AR Integration'
          ],
          notableProjects: ['Portfolio Interactive', 'NeuroCommerce 3D', 'AR Navigation'],
          certifications: [
            'Three.js Journey',
            'WebGL Fundamentals',
            'Shader Art Masterclass'
          ]
        }
      },
      {
        id: 'skill-3',
        title: 'Animation & Motion',
        subtitle: 'UI/UX Animation',
        description: 'GSAP, Lenis, and advanced animation techniques',
        color: '#FBBF24',
        icon: getAssetPath('nodes', 'animation-node.png'),
        tags: ['GSAP', 'Lenis', 'Framer Motion', 'Spring Physics'],
        proficiency: 85,
        years: 3,
        content: {
          expertise: [
            'GSAP Timeline & ScrollTrigger',
            'Smooth Scroll (Lenis) Integration',
            'Spring Physics Animations',
            'Micro-interactions',
            'Performance-First Animations'
          ],
          notableProjects: ['Portfolio Interactive', 'HealthSync Dashboard', 'Atlas UI'],
          certifications: [
            'GSAP Advanced Techniques',
            'UI Animation Mastery',
            'Scroll-Based Interactions'
          ]
        }
      },
      {
        id: 'skill-4',
        title: 'Backend & DevOps',
        subtitle: 'Server & Infrastructure',
        description: 'Node.js, cloud services, and deployment pipelines',
        color: '#FCD34D',
        icon: getAssetPath('nodes', 'backend-node.png'),
        tags: ['Node.js', 'AWS', 'Docker', 'CI/CD'],
        proficiency: 80,
        years: 4,
        content: {
          expertise: [
            'Node.js & Express.js',
            'AWS (Lambda, S3, CloudFront)',
            'Docker & Containerization',
            'CI/CD Pipelines',
            'Database Optimization'
          ],
          notableProjects: ['NeuroCommerce Backend', 'HealthSync API', 'Quantum Finance'],
          certifications: [
            'AWS Certified Developer',
            'Node.js Advanced Patterns',
            'DevOps Fundamentals'
          ]
        }
      }
    ]
  },

  // ==================== MOODBOARDS CLUSTER ====================
  moodboards: {
    id: 'moodboards-cluster',
    type: 'moodboards',
    title: 'Design Inspirations',
    description: 'Visual themes, design systems, and creative directions',
    position: [6, -1, -5],
    radius: 3.0,
    color: '#10B981',  // Emerald
    nodes: [
      {
        id: 'moodboard-1',
        title: 'CyberGlow',
        subtitle: 'Neon Futurism',
        description: 'Dark interfaces with neon accents and cyberpunk aesthetic',
        color: '#10B981',
        icon: getAssetPath('images', 'cyberglow-moodboard.png'),
        tags: ['Dark Theme', 'Neon', 'Futuristic', 'High Contrast'],
        theme: 'dark',
        palette: ['#0f172a', '#1e293b', '#10b981', '#34d399', '#8b5cf6'],
        content: {
          description: 'Inspired by cyberpunk aesthetics, this theme combines dark backgrounds with vibrant neon accents for high-impact visual interfaces.',
          applications: ['Gaming dashboards', 'Crypto interfaces', 'Music visualization', 'Data analytics'],
          characteristics: [
            'High contrast ratios',
            'Animated neon glows',
            'Grid-based layouts',
            'Futuristic typography',
            'Motion blur effects'
          ],
          examples: [
            getAssetPath('images', 'moodboard1-1.png'),
            getAssetPath('images', 'moodboard1-2.png'),
            getAssetPath('images', 'moodboard1-3.png')
          ]
        }
      },
      {
        id: 'moodboard-2',
        title: 'BioMorphic',
        subtitle: 'Organic Digital',
        description: 'Fluid shapes, natural textures, and organic motion patterns',
        color: '#34D399',
        icon: getAssetPath('images', 'biomorphic-moodboard.png'),
        tags: ['Organic', 'Fluid', 'Natural', 'Soft'],
        theme: 'light',
        palette: ['#f8fafc', '#e2e8f0', '#34d399', '#6ee7b7', '#fbbf24'],
        content: {
          description: 'A design language that brings organic, natural forms into digital interfaces with fluid animations and soft color palettes.',
          applications: ['Health & wellness apps', 'Education platforms', 'Creative tools', 'Eco-tech interfaces'],
          characteristics: [
            'Fluid shape morphing',
            'Natural gradient transitions',
            'Soft shadow systems',
            'Organic motion curves',
            'Natural material textures'
          ],
          examples: [
            getAssetPath('images', 'moodboard2-1.png'),
            getAssetPath('images', 'moodboard2-2.png'),
            getAssetPath('images', 'moodboard2-3.png')
          ]
        }
      },
      {
        id: 'moodboard-3',
        title: 'DataViz',
        subtitle: 'Information Architecture',
        description: 'Clean data visualization, information hierarchy, and analytical interfaces',
        color: '#6EE7B7',
        icon: getAssetPath('images', 'dataviz-moodboard.png'),
        tags: ['Data', 'Minimal', 'Analytical', 'Clean'],
        theme: 'dark',
        palette: ['#0f172a', '#1e293b', '#6ee7b7', '#93c5fd', '#c4b5fd'],
        content: {
          description: 'Focuses on clarity and efficiency in data presentation with minimal aesthetics and maximum information density.',
          applications: ['Financial dashboards', 'Analytics platforms', 'Monitoring systems', 'Scientific visualization'],
          characteristics: [
            'Minimalist aesthetic',
            'Clear typographic hierarchy',
            'Data density optimization',
            'Interactive visualization',
            'Accessible color schemes'
          ],
          examples: [
            getAssetPath('images', 'moodboard3-1.png'),
            getAssetPath('images', 'moodboard3-2.png'),
            getAssetPath('images', 'moodboard3-3.png')
          ]
        }
      },
      {
        id: 'moodboard-4',
        title: 'RetroWave',
        subtitle: '80s Synth Revival',
        description: 'Retro color palettes, geometric patterns, and nostalgic digital aesthetics',
        color: '#A7F3D0',
        icon: getAssetPath('images', 'retrowave-moodboard.png'),
        tags: ['Retro', 'Geometric', 'Vibrant', 'Nostalgic'],
        theme: 'dark',
        palette: ['#1e1b4b', '#312e81', '#f472b6', '#60a5fa', '#fbbf24'],
        content: {
          description: 'A nostalgic take on 80s digital aesthetics with vibrant color gradients, geometric patterns, and synthwave influences.',
          applications: ['Music players', 'Creative portfolios', 'Gaming interfaces', 'Entertainment apps'],
          characteristics: [
            'Vibrant gradient backgrounds',
            'Geometric grid systems',
            'Retro typography',
            'Synthwave color palettes',
            'Scanline and CRT effects'
          ],
          examples: [
            getAssetPath('images', 'moodboard4-1.png'),
            getAssetPath('images', 'moodboard4-2.png'),
            getAssetPath('images', 'moodboard4-3.png')
          ]
        }
      }
    ]
  }
};

/**
 * Utility functions for data manipulation
 */

// Get all clusters as array for BrainScene.js
export const getAllClusters = () => {
  return Object.values(portfolioData);
};

// Get specific cluster by ID
export const getClusterById = (clusterId) => {
  return Object.values(portfolioData).find(cluster => cluster.id === clusterId);
};

// Get all nodes across all clusters
export const getAllNodes = () => {
  return Object.values(portfolioData).flatMap(cluster => 
    cluster.nodes.map(node => ({
      ...node,
      clusterId: cluster.id,
      clusterType: cluster.type
    }))
  );
};

// Get node by ID (searches across all clusters)
export const getNodeById = (nodeId) => {
  for (const cluster of Object.values(portfolioData)) {
    const node = cluster.nodes.find(n => n.id === nodeId);
    if (node) {
      return {
        ...node,
        clusterId: cluster.id,
        clusterType: cluster.type
      };
    }
  }
  return null;
};

// Get nodes by tag (searches across all clusters)
export const getNodesByTag = (tag) => {
  const results = [];
  Object.values(portfolioData).forEach(cluster => {
    cluster.nodes.forEach(node => {
      if (node.tags && node.tags.includes(tag)) {
        results.push({
          ...node,
          clusterId: cluster.id,
          clusterType: cluster.type
        });
      }
    });
  });
  return results;
};

// Get featured projects
export const getFeaturedProjects = () => {
  return portfolioData.projects.nodes.filter(project => project.featured);
};

// Export as default for easy imports
export default portfolioData;