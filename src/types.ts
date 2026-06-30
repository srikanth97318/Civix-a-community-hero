/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type IssueCategory = 'infrastructure' | 'utilities' | 'sanitation' | 'safety' | 'environmental';
export type IssueSeverity = 'low' | 'medium' | 'high';
export type IssueStatus = 'reported' | 'in_progress' | 'resolved';

export interface LocationCoordinates {
  lat: number;
  lng: number;
}

export interface IssueUpdate {
  status: IssueStatus;
  comment: string;
  updatedAt: string;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  severity: IssueSeverity;
  status: IssueStatus;
  location: LocationCoordinates;
  address: string;
  imageUrl: string;
  voiceUrl?: string | null;
  upvotes: number;
  votedUsers: string[]; // List of user IDs
  verifiedBy: string[]; // List of user IDs
  reportedBy: string;
  reportedByUserId: string;
  reportedAt: string;
  authority: string;
  estimatedTime: string;
  urgencyScore: number; // 0 - 100
  isFakeReport: boolean;
  isDuplicate: boolean;
  duplicateOf: string | null;
  summary: string;
  updates: IssueUpdate[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  points: number;
  badges: string[];
  reportsCount: number;
  verificationsCount: number;
}

export interface Comment {
  id: string;
  issueId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  createdAt: string;
}

export interface ZoneHealth {
  zone: string;
  score: number; // 0 - 100
  activeIssues: number;
  resolvedIssues: number;
  totalIssues: number;
}

export interface CityHealthReport {
  cityScore: number; // Average of zone scores
  zones: ZoneHealth[];
  trends: {
    month: string;
    reported: number;
    resolved: number;
  }[];
  categoryDistribution: {
    category: IssueCategory;
    count: number;
  }[];
  hotspots: {
    name: string;
    lat: number;
    lng: number;
    issueCount: number;
    riskLevel: 'critical' | 'moderate' | 'low';
  }[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  createdAt: string;
}
