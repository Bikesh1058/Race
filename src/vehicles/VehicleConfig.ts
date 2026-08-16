export interface VehicleConfig {
  mass: number;
  wheelbase: number;
  trackWidth: number;
  maxSpeed: number;
  acceleration: number;
  steeringRate: number;
}

export const DEFAULT_VEHICLE_CONFIG: VehicleConfig = {
  mass: 1450,
  wheelbase: 2.75,
  trackWidth: 1.62,
  maxSpeed: 320,
  acceleration: 8.5,
  steeringRate: 2.4,
};