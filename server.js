import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const PORT = process.env.PORT || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const projects = [
  {
    id: 'stock-market',
    title: 'Stock Market App',
    category: 'SaaS',
    creator: 'Md. Ar Rafi',
    location: 'Dhaka, Bangladesh',
    likes: 2480,
    description: 'A clean trading dashboard designed to make market data feel simple, focused and human.',
    cover: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=90',
    screen: 'https://images.unsplash.com/photo-1642790106117-e829e14a795f?auto=format&fit=crop&w=900&q=85',
    featured: true
  },
  {
    id: 'musemind-brand',
    title: 'Musemind Studio',
    category: 'Best Project',
    creator: 'Musemind',
    location: 'Dubai, UAE',
    likes: 1930,
    description: 'A bold digital identity and product experience for a creative design agency.',
    cover: 'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1000&q=85',
    screen: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=900&q=85',
    featured: true
  },
  {
    id: 'fintech-dashboard',
    title: 'Fintech Dashboard',
    category: 'SaaS',
    creator: 'Ofspace',
    location: 'Dubai, UAE',
    likes: 1620,
    description: 'A calm finance workspace with clear insights, smart data views and a responsive system.',
    cover: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=85',
    screen: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=85',
    featured: true
  },
  {
    id: 'minimal-commerce',
    title: 'Form & Function',
    category: 'Best Project',
    creator: 'Studio North',
    location: 'London, UK',
    likes: 1420,
    description: 'A warm, minimal ecommerce experience that puts thoughtful objects first.',
    cover: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1000&q=85',
    screen: 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=900&q=85',
    featured: false
  },
  {
    id: 'travel-mobile',
    title: 'Travel Companion',
    category: 'Mobile App',
    creator: 'Pixel Union',
    location: 'Singapore',
    likes: 980,
    description: 'An intuitive travel planning app for discovering places and saving memorable journeys.',
    cover: 'https://images.unsplash.com/photo-1530789253388-582c481c54b0?auto=format&fit=crop&w=1000&q=85',
    screen: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9?auto=format&fit=crop&w=900&q=85',
    featured: false
  },
  {
    id: 'creative-portfolio',
    title: 'Creative Portfolio',
    category: 'Web Design',
    creator: 'Aarav Design',
    location: 'Jaipur, India',
    likes: 870,
    description: 'An expressive portfolio system built around large imagery and simple navigation.',
    cover: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1000&q=85',
    screen: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=85',
    featured: false
  }
];

const teams = [
  {
    id: 'musemind',
    name: 'Musemind',
    city: 'Dubai, UAE',
    specialty: 'UI/UX Agency',
    followers: '5,672',
    following: '273',
    projects: '20,453',
    about: 'Crafting digital products for startups, specializing in SaaS, product strategy and thoughtful user experiences.',
    logo: 'M',
    color: '#d5ff36',
    avatar: 'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=400&q=85',
    projectIds: ['musemind-brand', 'stock-market', 'minimal-commerce', 'travel-mobile']
  },
  {
    id: 'ofspace',
    name: 'Ofspace',
    city: 'Dubai, UAE',
    specialty: 'Product Design Studio',
    followers: '3,840',
    following: '188',
    projects: '12,640',
    about: 'We turn complex ideas into useful, beautiful digital products for ambitious teams.',
    logo: 'O',
    color: '#f4b59c',
    avatar: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=400&q=85',
    projectIds: ['fintech-dashboard', 'creative-portfolio', 'stock-market']
  },
  {
    id: 'studionorth',
    name: 'Studio North',
    city: 'London, UK',
    specialty: 'Brand & Digital',
    followers: '2,910',
    following: '146',
    projects: '8,210',
    about: 'Independent creatives building distinct identities and digital-first brand experiences.',
    logo: 'N',
    color: '#b7c7ff',
    avatar: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=85',
    projectIds: ['minimal-commerce', 'travel-mobile']
  }
];

const contactRequests = [];

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'DesignOrbit API' });
});

app.get('/api/projects', (req, res) => {
  const category = String(req.query.category || 'All');
  const search = String(req.query.search || '').trim().toLowerCase();
  let result = [...projects];

  if (category === 'Best Project') {
    result = result.filter((project) => project.category === 'Best Project' || project.featured);
  } else if (category !== 'All') {
    result = result.filter((project) => project.category === category);
  }

  if (search) {
    result = result.filter((project) =>
      [project.title, project.category, project.creator, project.description]
        .some((value) => value.toLowerCase().includes(search))
    );
  }

  res.json({ projects: result });
});

app.get('/api/projects/:id', (req, res) => {
  const project = projects.find((item) => item.id === req.params.id);
  if (!project) return res.status(404).json({ message: 'Project not found.' });
  res.json({ project });
});

app.get('/api/teams', (_req, res) => {
  res.json({ teams });
});

app.get('/api/teams/:id', (req, res) => {
  const team = teams.find((item) => item.id === req.params.id);
  if (!team) return res.status(404).json({ message: 'Team not found.' });
  const teamProjects = projects.filter((project) => team.projectIds.includes(project.id));
  res.json({ team, projects: teamProjects });
});

app.post('/api/contact', (req, res) => {
  const { name, email, message, teamId } = req.body || {};
  const team = teams.find((item) => item.id === teamId);

  if (!name || String(name).trim().length < 2) {
    return res.status(400).json({ message: 'Please enter your name.' });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
    return res.status(400).json({ message: 'Please enter a valid email.' });
  }
  if (!message || String(message).trim().length < 10) {
    return res.status(400).json({ message: 'Message should be at least 10 characters.' });
  }

  const request = {
    id: 'DO-' + Date.now().toString(36).toUpperCase(),
    name: String(name).trim(),
    email: String(email).trim(),
    message: String(message).trim(),
    team: team ? team.name : 'General enquiry',
    createdAt: new Date().toISOString()
  };
  contactRequests.push(request);
  res.status(201).json({ message: 'Your message has been sent successfully.', requestId: request.id });
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log('DesignOrbit is running at http://localhost:' + PORT);
});
