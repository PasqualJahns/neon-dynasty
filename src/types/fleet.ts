export interface Ship {
  id: string;
  name: string;
  class: 'shuttle' | 'freighter' | 'tanker' | 'liner' | 'capital';
  cargoCap: number;
  fuelCap: number;
  fuel: number;
  colonyId: string | null;
  active: boolean;
}

export interface GroundVehicle {
  id: string;
  name: string;
  type: 'rover' | 'hauler' | 'harvester';
  cargoCap: number;
  colonyId: string;
  active: boolean;
}

export interface AtmosphericVehicle {
  id: string;
  name: string;
  type: 'sky-harvester' | 'cloud-platform' | 'gas-collector';
  outputPerTurn: number;
  resource: 'he3' | 'ore' | 'synthBio';
  colonyId: string;
  active: boolean;
}

export interface Habitation {
  colonyId: string;
  modules: number;
  crewCapacity: number;
  crewAssigned: number;
  cloneTanks: number;
}

export interface Rival {
  id: string;
  name: string;
  credits: number;
  location: string;
  reputation: number;
}

export interface Office {
  id: number;
  title: string;
  cost: number;
  perk: string;
}