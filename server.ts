/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { Issue, Comment, User, CityHealthReport, IssueCategory, IssueStatus, IssueSeverity } from './src/types';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Set up maximum request payload limits to handle image uploads
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Initialize Google GenAI SDK (only server-side)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Database file path for persistence
const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

// Ensure db directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// Initial Seed Users
const SEED_USERS: User[] = [
  {
    id: 'user_1',
    name: 'Sarah Jenkins',
    email: 'sarah.j@civic.org',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    points: 450,
    badges: ['Pothole Patrol', 'Vigilant Citizen', 'Green Guardian'],
    reportsCount: 12,
    verificationsCount: 34
  },
  {
    id: 'user_2',
    name: 'Marcus Chen',
    email: 'marcus.c@neighborhood.net',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    points: 280,
    badges: ['Lightbringer', 'Active Voter'],
    reportsCount: 5,
    verificationsCount: 22
  },
  {
    id: 'user_3',
    name: 'Elena Rostova',
    email: 'elena.r@eco-action.org',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80',
    points: 620,
    badges: ['Eco Warrior', 'Super Validator', 'Community Pillar'],
    reportsCount: 18,
    verificationsCount: 51
  }
];

// Initial Seed Issues
const SEED_ISSUES: Issue[] = [
  {
    id: 'issue_1',
    title: 'Hazardous Deep Pothole',
    description: 'A massive, water-filled pothole has formed in the middle lane, right before the pedestrian crossing. It forces cars to swerve suddenly, risking head-on collisions. Multiple cyclists have almost crashed here.',
    category: 'infrastructure',
    severity: 'high',
    status: 'in_progress',
    location: { lat: 37.7749, lng: -122.4194 },
    address: 'Market St & 8th St, San Francisco, CA',
    imageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=800&q=80',
    upvotes: 42,
    votedUsers: ['user_2', 'user_3'],
    verifiedBy: ['user_2', 'user_3', 'user_1'],
    reportedBy: 'Sarah Jenkins',
    reportedByUserId: 'user_1',
    reportedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 days ago
    authority: 'SF Dept of Public Works (DPW) - Road Maintenance',
    estimatedTime: '48 Hours',
    urgencyScore: 88,
    isFakeReport: false,
    isDuplicate: false,
    duplicateOf: null,
    summary: 'REPORT STATEMENT:\nLocation: Market St & 8th St crossing\nDefect: Pothole exceeding 2.5 feet diameter, 6 inches depth.\nHazard Level: High (Active swerving hazard for heavy arterial traffic; high risk for micromobility operators).\nAction Requested: Immediate cold-patch repair followed by permanent resurfacing during off-peak hours.',
    updates: [
      {
        status: 'reported',
        comment: 'Issue logged via Civix AI. Automatically dispatched to DPW dispatch queue.',
        updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        status: 'in_progress',
        comment: 'DPW Maintenance Team Crew-B assigned. Work order #RD-99382 scheduled for pavement patching.',
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      }
    ]
  },
  {
    id: 'issue_2',
    title: 'Burst Main Line Water Leak',
    description: 'Clean drinking water is bursting out of the sidewalk pavement joint, flooding the entire gutter and spilling into the local storefront entryways. The water pressure is steadily increasing.',
    category: 'utilities',
    severity: 'high',
    status: 'reported',
    location: { lat: 37.7833, lng: -122.4167 },
    address: "Taylor St & O'Farrell St, San Francisco, CA",
    imageUrl: 'https://images.unsplash.com/photo-1542013936693-8848e574047a?auto=format&fit=crop&w=800&q=80',
    upvotes: 28,
    votedUsers: ['user_1'],
    verifiedBy: ['user_1', 'user_3'],
    reportedBy: 'Marcus Chen',
    reportedByUserId: 'user_2',
    reportedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
    authority: 'San Francisco Water Enterprise (SFPUC)',
    estimatedTime: '12 Hours',
    urgencyScore: 94,
    isFakeReport: false,
    isDuplicate: false,
    duplicateOf: null,
    summary: 'REPORT STATEMENT:\nLocation: Sidewalk near O\'Farrell St corner\nDefect: High pressure utility rupture underneath public concrete easement.\nHazard Level: Critical (Structural basement flooding risk; massive clean water waste; street erosion).\nAction Requested: Emergency dispatch valve shutdown and pipe collar replacement.',
    updates: [
      {
        status: 'reported',
        comment: 'Emergency utility issue categorized. Automated high-priority SMS dispatched to SFPUC emergency services.',
        updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
      }
    ]
  },
  {
    id: 'issue_3',
    title: 'Broken High-Pressure Streetlight',
    description: 'The street lamp is completely dead. This creates a very dark section on Haight Street between Cole and Clayton where there is heavy pedestrian traffic in the evening. Increases the feeling of insecurity.',
    category: 'utilities',
    severity: 'low',
    status: 'resolved',
    location: { lat: 37.7699, lng: -122.4468 },
    address: 'Haight St & Cole St, San Francisco, CA',
    imageUrl: 'https://images.unsplash.com/photo-1509395062183-67c5ad6faff9?auto=format&fit=crop&w=800&q=80',
    upvotes: 14,
    votedUsers: ['user_1', 'user_2'],
    verifiedBy: ['user_1', 'user_2', 'user_3'],
    reportedBy: 'Elena Rostova',
    reportedByUserId: 'user_3',
    reportedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 days ago
    authority: 'SFPUC Power Enterprise - Streetlight Division',
    estimatedTime: '5 Days',
    urgencyScore: 42,
    isFakeReport: false,
    isDuplicate: false,
    duplicateOf: null,
    summary: 'REPORT STATEMENT:\nLocation: Haight St pole #SL-4492\nDefect: Inoperative LED luminaire.\nHazard Level: Moderate-Low (Dark hotspot on commercial sidewalk corridor; security concerns).\nAction Requested: standard bulb/ballast replacement work order.',
    updates: [
      {
        status: 'reported',
        comment: 'Issue logged and cataloged.',
        updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        status: 'in_progress',
        comment: 'Technician dispatched to inspect the pole. Ballast failure identified.',
        updatedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        status: 'resolved',
        comment: 'LED luminaire assembly replaced. Streetlight fully operational. Verified by community sensor and 3 user confirmations.',
        updatedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString()
      }
    ]
  },
  {
    id: 'issue_4',
    title: 'Overflowing Commercial Dumpster',
    description: 'Valencias retail trash bins are fully loaded and commercial waste has spilled out over the pedestrian corridor. It blocks the wheelchair ramp and has attracted a large swarm of flies and rodents.',
    category: 'sanitation',
    severity: 'medium',
    status: 'in_progress',
    location: { lat: 37.7599, lng: -122.4348 },
    address: 'Valencia St & 18th St, San Francisco, CA',
    imageUrl: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=800&q=80',
    upvotes: 21,
    votedUsers: ['user_3'],
    verifiedBy: ['user_3', 'user_2'],
    reportedBy: 'Elena Rostova',
    reportedByUserId: 'user_3',
    reportedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    authority: 'Recology San Francisco - Urban Sanitation',
    estimatedTime: '24 Hours',
    urgencyScore: 68,
    isFakeReport: false,
    isDuplicate: false,
    duplicateOf: null,
    summary: 'REPORT STATEMENT:\nLocation: Side lane adjacent to commercial shops on Valencia.\nDefect: Commercial dumpster containment failure; severe overflow on sidewalk ADA ramp.\nHazard Level: Moderate (Public bio-hazard, obstruction of accessible pathway).\nAction Requested: Emergency container clearance and localized sidewalk washdown.',
    updates: [
      {
        status: 'reported',
        comment: 'Report logged. Routed to Recology Commercial Sanitation.',
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        status: 'in_progress',
        comment: 'Service ticket #REC-7731 issued. Sanitation sweep truck dispatched for clean-up.',
        updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString() // 12h ago
      }
    ]
  }
];

const SEED_COMMENTS: Comment[] = [
  {
    id: 'c1',
    issueId: 'issue_1',
    userId: 'user_2',
    userName: 'Marcus Chen',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    text: 'I rode my bicycle past here yesterday and almost lost control. Glad this is finally reported and DPW is moving on it!',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'c2',
    issueId: 'issue_1',
    userId: 'user_3',
    userName: 'Elena Rostova',
    userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80',
    text: 'Upvoted and verified. Let\'s keep pressure on DPW. They took over a week for the pothole on 10th street.',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'c3',
    issueId: 'issue_2',
    userId: 'user_3',
    userName: 'Elena Rostova',
    userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80',
    text: 'The water is reaching the doorway of the bakery! We need a swift shutoff.',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  }
];

// Helper to load/save database
function loadDatabase() {
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    } catch (e) {
      console.error('Error reading database, using seeds', e);
    }
  }
  // Seeding initial database
  const initialData = {
    issues: SEED_ISSUES,
    comments: SEED_COMMENTS,
    users: SEED_USERS
  };
  saveDatabase(initialData);
  return initialData;
}

function saveDatabase(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error writing to database', e);
  }
}

// REST API Endpoints

// GET all issues
app.get('/api/issues', (req, res) => {
  const db = loadDatabase();
  res.json(db.issues);
});

// GET issue comments
app.get('/api/issues/:id/comments', (req, res) => {
  const db = loadDatabase();
  const issueId = req.params.id;
  const filtered = db.comments.filter((c: Comment) => c.issueId === issueId);
  res.json(filtered);
});

// POST new comment
app.post('/api/issues/:id/comments', (req, res) => {
  const db = loadDatabase();
  const issueId = req.params.id;
  const { text, userId, userName, userAvatar } = req.body;

  if (!text || !userId) {
    return res.status(400).json({ error: 'Text and userId are required.' });
  }

  const newComment: Comment = {
    id: `c_${Date.now()}`,
    issueId,
    userId,
    userName: userName || 'Anonymous Citizen',
    userAvatar: userAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
    text,
    createdAt: new Date().toISOString()
  };

  db.comments.push(newComment);
  saveDatabase(db);
  res.status(201).json(newComment);
});

// Upvote / downvote issue
app.post('/api/issues/:id/vote', (req, res) => {
  const db = loadDatabase();
  const id = req.params.id;
  const { userId, voteType } = req.body; // voteType: 'up' | 'down'

  if (!userId) return res.status(400).json({ error: 'userId is required' });

  const issueIndex = db.issues.findIndex((i: Issue) => i.id === id);
  if (issueIndex === -1) return res.status(404).json({ error: 'Issue not found' });

  const issue: Issue = db.issues[issueIndex];
  const hasVoted = issue.votedUsers.includes(userId);

  if (voteType === 'up') {
    if (!hasVoted) {
      issue.votedUsers.push(userId);
      issue.upvotes += 1;
      // reward point to user
      const userIndex = db.users.findIndex((u: User) => u.id === userId);
      if (userIndex !== -1) {
        db.users[userIndex].points += 5; // 5 points for upvoting
      }
    } else {
      // remove vote
      issue.votedUsers = issue.votedUsers.filter(uid => uid !== userId);
      issue.upvotes = Math.max(0, issue.upvotes - 1);
    }
  }

  db.issues[issueIndex] = issue;
  saveDatabase(db);
  res.json(issue);
});

// Verify community issue
app.post('/api/issues/:id/verify', (req, res) => {
  const db = loadDatabase();
  const id = req.params.id;
  const { userId } = req.body;

  if (!userId) return res.status(400).json({ error: 'userId is required' });

  const issueIndex = db.issues.findIndex((i: Issue) => i.id === id);
  if (issueIndex === -1) return res.status(404).json({ error: 'Issue not found' });

  const issue: Issue = db.issues[issueIndex];
  if (!issue.verifiedBy.includes(userId)) {
    issue.verifiedBy.push(userId);
    
    // Reward points for verification
    const userIndex = db.users.findIndex((u: User) => u.id === userId);
    if (userIndex !== -1) {
      db.users[userIndex].points += 15; // 15 points for verification
      db.users[userIndex].verificationsCount += 1;
      
      // Check for badges
      const user = db.users[userIndex];
      if (user.verificationsCount >= 30 && !user.badges.includes('Super Validator')) {
        user.badges.push('Super Validator');
      } else if (user.verificationsCount >= 10 && !user.badges.includes('Vigilant Citizen')) {
        user.badges.push('Vigilant Citizen');
      }
    }

    // AI dynamic urgency bump if many verifications
    if (issue.verifiedBy.length >= 3 && issue.urgencyScore < 95) {
      issue.urgencyScore = Math.min(100, issue.urgencyScore + 5);
    }
  }

  db.issues[issueIndex] = issue;
  saveDatabase(db);
  res.json(issue);
});

// Update issue status (Simulation for authority dashboard)
app.post('/api/issues/:id/status', (req, res) => {
  const db = loadDatabase();
  const id = req.params.id;
  const { status, comment } = req.body; // status: reported, in_progress, resolved

  if (!status) return res.status(400).json({ error: 'status is required' });

  const issueIndex = db.issues.findIndex((i: Issue) => i.id === id);
  if (issueIndex === -1) return res.status(404).json({ error: 'Issue not found' });

  const issue: Issue = db.issues[issueIndex];
  issue.status = status;
  issue.updates.push({
    status,
    comment: comment || `Status updated to ${status}.`,
    updatedAt: new Date().toISOString()
  });

  // If issue is resolved, reward points to the reporter!
  if (status === 'resolved') {
    const reporterUserId = issue.reportedByUserId;
    const userIndex = db.users.findIndex((u: User) => u.id === reporterUserId);
    if (userIndex !== -1) {
      db.users[userIndex].points += 100; // 100 big points for a resolved report!
      
      // Give a badge if they got a resolve
      if (!db.users[userIndex].badges.includes('Civic Achiever')) {
        db.users[userIndex].badges.push('Civic Achiever');
      }
    }
  }

  db.issues[issueIndex] = issue;
  saveDatabase(db);
  res.json(issue);
});

// GET users leaderboard
app.get('/api/users/leaderboard', (req, res) => {
  const db = loadDatabase();
  const sorted = [...db.users].sort((a, b) => b.points - a.points);
  res.json(sorted);
});

// GET user info
app.get('/api/users/:id', (req, res) => {
  const db = loadDatabase();
  const user = db.users.find((u: User) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

// AI Agent System - Analyze Issue (supports base64 image or text description or both)
app.post('/api/issues/analyze', async (req, res) => {
  const { image, text, location, address } = req.body;

  if (!image && !text) {
    return res.status(400).json({ error: 'Provide at least an image or a text description to analyze.' });
  }

  try {
    // Collect active issues to do duplicate detection
    const db = loadDatabase();
    const activeIssuesSummary = db.issues
      .filter((i: Issue) => i.status !== 'resolved')
      .map((i: Issue) => ({
        id: i.id,
        title: i.title,
        category: i.category,
        lat: i.location.lat,
        lng: i.location.lng,
        address: i.address
      }));

    const contents: any[] = [];
    
    // Add image part if available
    if (image) {
      const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
      const mimeType = image.match(/^data:(image\/\w+);base64,/)?.[1] || 'image/jpeg';
      contents.push({
        inlineData: {
          mimeType,
          data: base64Data
        }
      });
    }

    // Formulate a very descriptive text prompt with context and schemas
    const promptString = `
You are the AI Core of "Civix", a highly intelligent civic engineering platform deployed on Google Cloud to help municipalities optimize public service delivery.

Analyze the provided input (image and/or text description) detailing a community issue.

YOUR TASKS:
1. Detect and classify the issue category: 'infrastructure' (roads, pavement, bridge), 'utilities' (water leakage, drainage burst, broken streetlight, electricity spark), 'sanitation' (overflowing garbage, illegal dumping, littering), 'safety' (fire hazard, unsafe crossing, collapsed structure, broken railing), or 'environmental' (fallen trees, public park degradation, soil landslide).
2. Generate a professional Title and detailed Description for this report.
3. Assign a Severity Level ('low', 'medium', 'high').
4. Predict an Urgency & Impact Score (0 to 100), based on risk of injury, utility disruption, financial loss, and community impact.
5. Suggest the most appropriate Local Responsible Authority/Department (be specific, e.g. "Department of Water and Sewage", "Municipal Power Board", "City Road and Transit Authority").
6. Estimate the standard Resolution Time based on historical civic repair SLA metrics (e.g. "12 Hours", "24 Hours", "3 Days", "7 Days").
7. Check for duplicate reports: Check the list of active issues below. If the new issue is within the same area (or is describing the exact same problem as one on the list), mark "isDuplicate" as true and set "duplicateOf" to that issue's ID.
8. Safety check: Detect if this report is a fake, spam, or abusive report (unrelated to public civic utility problems, e.g. selling goods, advertisement, selfie, gibberish). Mark "isFakeReport" as true if so.
9. Generate a highly structured, formal Complaint Summary. It should read like an official grievance document ready to be dispatched to city managers, explaining: the core problem, location context, risk analysis, and priority actions.

ACTIVE NEIGHBORHOOD ISSUES (FOR DUPLICATE CHECKS):
${JSON.stringify(activeIssuesSummary, null, 2)}

Current report location context:
Latitude: ${location?.lat || 'Unknown'}
Longitude: ${location?.lng || 'Unknown'}
Reported Address: ${address || 'Unknown'}

User Text Description (if any):
"${text || ''}"

Return the analysis STRICTLY in JSON format following this schema:
{
  "category": "infrastructure" | "utilities" | "sanitation" | "safety" | "environmental",
  "title": "A short, professional title",
  "description": "A refined, detailed description of the reported problem",
  "severity": "low" | "medium" | "high",
  "urgencyScore": number (0 to 100),
  "authority": "Suggested municipal department",
  "estimatedTime": "Estimated resolution SLA (e.g., '48 Hours', '5 Days')",
  "isFakeReport": boolean,
  "isDuplicate": boolean,
  "duplicateOf": "matching_issue_id" or null,
  "summary": "Full formatted Complaint Summary letter suitable for city managers"
}
`;

    contents.push({ text: promptString });

    // Call Gemini 3.5-flash for processing
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, enum: ['infrastructure', 'utilities', 'sanitation', 'safety', 'environmental'] },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            severity: { type: Type.STRING, enum: ['low', 'medium', 'high'] },
            urgencyScore: { type: Type.INTEGER },
            authority: { type: Type.STRING },
            estimatedTime: { type: Type.STRING },
            isFakeReport: { type: Type.BOOLEAN },
            isDuplicate: { type: Type.BOOLEAN },
            duplicateOf: { type: Type.STRING },
            summary: { type: Type.STRING }
          },
          required: ['category', 'title', 'description', 'severity', 'urgencyScore', 'authority', 'estimatedTime', 'isFakeReport', 'isDuplicate', 'summary']
        }
      }
    });

    const result = JSON.parse(response.text?.trim() || '{}');
    res.json(result);

  } catch (error) {
    console.error('Error analyzing issue with Gemini API:', error);
    res.status(500).json({ error: 'AI Analysis engine failed. Please try reporting manually.', details: String(error) });
  }
});

// POST save a validated civic issue
app.post('/api/issues', (req, res) => {
  const db = loadDatabase();
  const newIssueData = req.body;

  if (!newIssueData.title || !newIssueData.category) {
    return res.status(400).json({ error: 'Title and Category are required to submit an issue.' });
  }

  // Create full issue object
  const newIssue: Issue = {
    id: `issue_${Date.now()}`,
    title: newIssueData.title,
    description: newIssueData.description || '',
    category: newIssueData.category,
    severity: newIssueData.severity || 'low',
    status: 'reported',
    location: newIssueData.location || { lat: 37.7749, lng: -122.4194 },
    address: newIssueData.address || 'Unknown Address',
    imageUrl: newIssueData.imageUrl || 'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=format&fit=crop&w=800&q=80',
    voiceUrl: newIssueData.voiceUrl || null,
    upvotes: 1,
    votedUsers: [newIssueData.reportedByUserId || 'user_1'],
    verifiedBy: [],
    reportedBy: newIssueData.reportedBy || 'Sarah Jenkins',
    reportedByUserId: newIssueData.reportedByUserId || 'user_1',
    reportedAt: new Date().toISOString(),
    authority: newIssueData.authority || 'Local Municipal Council',
    estimatedTime: newIssueData.estimatedTime || '3 Days',
    urgencyScore: newIssueData.urgencyScore || 50,
    isFakeReport: newIssueData.isFakeReport || false,
    isDuplicate: newIssueData.isDuplicate || false,
    duplicateOf: newIssueData.duplicateOf || null,
    summary: newIssueData.summary || 'Civic complaint created successfully.',
    updates: [
      {
        status: 'reported',
        comment: 'Issue reported to Civix platform. Dispatched to local municipal workflow.',
        updatedAt: new Date().toISOString()
      }
    ]
  };

  db.issues.unshift(newIssue);

  // Reward points to reporting user
  const userIndex = db.users.findIndex((u: User) => u.id === newIssue.reportedByUserId);
  if (userIndex !== -1) {
    db.users[userIndex].points += 50; // 50 points for creating a detailed report
    db.users[userIndex].reportsCount += 1;
    
    // Badge checks
    const user = db.users[userIndex];
    if (user.reportsCount >= 15 && !user.badges.includes('Green Guardian')) {
      user.badges.push('Green Guardian');
    } else if (user.reportsCount >= 5 && !user.badges.includes('Pothole Patrol')) {
      user.badges.push('Pothole Patrol');
    }
  }

  saveDatabase(db);
  res.status(201).json(newIssue);
});

// GET dynamic city insights and predictive analytics
app.get('/api/dashboard/insights', (req, res) => {
  const db = loadDatabase();
  const issues: Issue[] = db.issues;

  // 1. Calculate City Health Score
  // Calculated based on: resolved vs active issues, penalizing active high severity issues
  const resolved = issues.filter(i => i.status === 'resolved').length;
  const activeHigh = issues.filter(i => i.status !== 'resolved' && i.severity === 'high').length;
  const activeMed = issues.filter(i => i.status !== 'resolved' && i.severity === 'medium').length;
  const activeLow = issues.filter(i => i.status !== 'resolved' && i.severity === 'low').length;
  const total = issues.length || 1;

  // Formula: start at 100, subtract weight for active issues, add points for resolution rate
  const resolutionRate = resolved / total;
  const healthPenalty = (activeHigh * 15) + (activeMed * 8) + (activeLow * 3);
  const cityScore = Math.max(10, Math.min(100, Math.round(100 - healthPenalty + (resolutionRate * 20))));

  // 2. Zone Health scores
  // Divide SF into some simulated zones based on lat/lng boundaries
  const zonesList = [
    { name: 'Downtown / SoMa', bounds: { minLat: 37.77, maxLat: 37.79, minLng: -122.42, maxLng: -122.40 } },
    { name: 'Mission District', bounds: { minLat: 37.74, maxLat: 37.769, minLng: -122.44, maxLng: -122.41 } },
    { name: 'Haight-Ashbury / Richmond', bounds: { minLat: 37.76, maxLat: 37.785, minLng: -122.48, maxLng: -122.441 } }
  ];

  const zones: any[] = zonesList.map(z => {
    const zoneIssues = issues.filter(i => 
      i.location.lat >= z.bounds.minLat && 
      i.location.lat <= z.bounds.maxLat && 
      i.location.lng >= z.bounds.minLng && 
      i.location.lng <= z.bounds.maxLng
    );
    const zTotal = zoneIssues.length;
    const zResolved = zoneIssues.filter(i => i.status === 'resolved').length;
    const zActiveHigh = zoneIssues.filter(i => i.status !== 'resolved' && i.severity === 'high').length;
    const zActiveMed = zoneIssues.filter(i => i.status !== 'resolved' && i.severity === 'medium').length;

    const penalty = (zActiveHigh * 18) + (zActiveMed * 10);
    const zScore = Math.max(20, Math.min(100, Math.round(100 - penalty + ((zResolved / (zTotal || 1)) * 15))));

    return {
      zone: z.name,
      score: zScore,
      activeIssues: zTotal - zResolved,
      resolvedIssues: zResolved,
      totalIssues: zTotal
    };
  });

  // 3. Trends over months
  const trends = [
    { month: 'Jan', reported: 15, resolved: 12 },
    { month: 'Feb', reported: 18, resolved: 15 },
    { month: 'Mar', reported: 22, resolved: 19 },
    { month: 'Apr', reported: 29, resolved: 21 },
    { month: 'May', reported: 35, resolved: 28 },
    { month: 'Jun', reported: issues.length + 10, resolved: issues.filter(i => i.status === 'resolved').length + 8 }
  ];

  // 4. Category distribution
  const categories: IssueCategory[] = ['infrastructure', 'utilities', 'sanitation', 'safety', 'environmental'];
  const categoryDistribution = categories.map(cat => ({
    category: cat,
    count: issues.filter(i => i.category === cat).length
  }));

  // 5. Hotspots and Predictive hotspots (areas showing dense clustering or frequent new issues)
  const hotspots = [
    { name: 'Market St Transbay Corridor', lat: 37.779, lng: -122.411, issueCount: 8, riskLevel: 'critical' as const },
    { name: 'Valencia St Commercial Block', lat: 37.761, lng: -122.422, issueCount: 5, riskLevel: 'moderate' as const },
    { name: 'Mission St & 16th Intersection', lat: 37.764, lng: -122.419, issueCount: 11, riskLevel: 'critical' as const },
    { name: 'Haight & Cole Transit Stop', lat: 37.770, lng: -122.447, issueCount: 3, riskLevel: 'low' as const }
  ];

  const report: CityHealthReport = {
    cityScore,
    zones,
    trends,
    categoryDistribution,
    hotspots
  };

  res.json(report);
});

// AI Chatbot - Civic Guidance with real neighborhood issue context
app.post('/api/ai/chat', async (req, res) => {
  const { message, history } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  try {
    const db = loadDatabase();
    const activeIssuesList = db.issues.map((i: Issue) => ({
      title: i.title,
      category: i.category,
      status: i.status,
      address: i.address,
      severity: i.severity,
      upvotes: i.upvotes,
      reportedAt: i.reportedAt,
      authority: i.authority
    }));

    const systemInstruction = `
You are the "Civix Assistant", an AI civic action chatbot helper.
You are helping a citizen navigate community actions, city laws, and local reports.
You have direct, real-time knowledge of all active reports in the neighborhood.

Here is the current list of active neighborhood reports:
${JSON.stringify(activeIssuesList, null, 2)}

YOUR GUIDELINES:
1. Be extremely helpful, welcoming, polite, and community-minded.
2. If the user asks about street problems, let them know if there is already a report filed for that area using the active reports context above (e.g., "Yes! Sarah Jenkins reported a Hazardous Pothole on Market St & 8th St, which is currently In Progress").
3. Give helpful civic guidance. For example, explain how to file a noise complaint, what authorities are responsible for power outages, or how they can earn points in the Civix gamification system (Reporting = 50 pts, Verification = 15 pts, Upvoting = 5 pts, Issue Resolution = 100 pts!).
4. Keep answers concise, highly structured, and scannable. Use bullet points where appropriate.
5. Do not hallucinate issue statistics. Stick strictly to the active reports context provided.
`;

    // Format chat history
    const geminiHistory = (history || []).map((msg: any) => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    // Add current user message
    geminiHistory.push({
      role: 'user',
      parts: [{ text: message }]
    });

    // Run Chat model
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: geminiHistory,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });

  } catch (error) {
    console.error('Error in chatbot endpoint:', error);
    res.status(500).json({ error: 'Chatbot engine failed.', details: String(error) });
  }
});

// AI Voice Reporting - Simulates Voice Transcription & analysis in one
app.post('/api/ai/voice-report', async (req, res) => {
  const { transcript, location, address } = req.body;

  if (!transcript) {
    return res.status(400).json({ error: 'Speech transcript is required.' });
  }

  try {
    const contents = [{
      text: `
You are a civic translation agent. A citizen has just dictated a street problem verbally.
Here is the raw speech-to-text transcript:
"${transcript}"

Extract and format this into a highly structured community report, predicting appropriate fields:
- Category (infrastructure, utilities, sanitation, safety, environmental)
- Short professional Title (max 5 words)
- Highly descriptive cleaned-up Description (expand nicely based on context)
- Severity (low, medium, high)
- Urgency Score (0 - 100)
- Suggest appropriate Responsible Authority
- Estimated standard Resolution Time

Return the result strictly in JSON format matching this schema:
{
  "category": "category_string",
  "title": "Clean professional title",
  "description": "Expanded professional description",
  "severity": "low" | "medium" | "high",
  "urgencyScore": number,
  "authority": "responsible department name",
  "estimatedTime": "resolution time SLA",
  "summary": "Full grievance statement"
}
`
    }];

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const result = JSON.parse(response.text?.trim() || '{}');
    res.json(result);

  } catch (error) {
    console.error('Error in voice-report analyzer:', error);
    res.status(500).json({ error: 'Voice analysis engine failed.' });
  }
});

// Express route handling: Vite in development, static build files in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    // Mount Vite dev server middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite middleware mounted in Development mode');
  } else {
    // Serve production static files
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Static directory served in Production mode');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Civix application listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
