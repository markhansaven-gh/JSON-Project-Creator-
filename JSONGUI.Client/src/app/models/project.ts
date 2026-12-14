// src/app/models/data.ts

export interface Project {
  id: number;
  projectCategory: string;
  projectType: string;
  name: string;
  shortSynopsis: string;
  description: string;
}

export const ProjectCategories = {
  DesignAndProgramming: "DesignAndProgramming",
  ArtAndAnimation: "ArtAndAnimation",
  Music: "Music"
} as const;

export const ProjectTypes = {
  FullStack: "FullStackApplication",
  BackEnd: "BackEnd",
  FrontEnd: "FrontEnd",
  DatabaseAdministration: "DatabaseAdministration",
  AnimationProject: "AnimationProject",
  CharacterArt: "CharacterArt",
  WorldDesign: "WorldDesign",
  MusicComposition: "MusicComposition",
  Orchestration: "Orchestration",
  MusicProduction: "MusicProduction"
} as const;
