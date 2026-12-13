const FALLBACK_IMAGES = {
  car: '/vehicles/car-hatchback.svg',
  suv: '/vehicles/suv.svg',
  van: '/vehicles/van.svg',
  bike: '/vehicles/scooter.svg',
  auto: '/vehicles/auto.svg',
};

export const getVehicleImage = (vehicle) => {
  if (vehicle?.image) return vehicle.image;
  if (vehicle?.fuelType === 'electric' && vehicle?.type === 'car') {
    return '/vehicles/ev-car.svg';
  }
  return FALLBACK_IMAGES[vehicle?.type] || '/vehicles/car-hatchback.svg';
};

export const getFallbackVehicleImage = (vehicle) => {
  if (vehicle?.fuelType === 'electric' && vehicle?.type === 'car') {
    return '/vehicles/ev-car.svg';
  }
  return FALLBACK_IMAGES[vehicle?.type] || '/vehicles/car-hatchback.svg';
};

export const formatINR = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export const formatDateInput = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const addDaysToDate = (dateString, days) => {
  const [year, month, day] = dateString.split('-').map(Number);
  return formatDateInput(new Date(year, month - 1, day + days));
};

export const formatShortDate = (dateValue) =>
  new Date(dateValue).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
