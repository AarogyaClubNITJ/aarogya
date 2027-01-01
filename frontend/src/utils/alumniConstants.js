export const NITJ_DEPARTMENTS = [
  'Biotechnology',
  'Chemical Engineering',
  'Civil Engineering',
  'Computer Science & Engineering',
  'Data Science & Engineering',
  'Electrical Engineering',
  'Electronics & Communication Engineering',
  'Electronics & VLSI Engineering',
  'Industrial & Production Engineering',
  'Information Technology',
  'Instrumentation & Control Engineering',
  'Mathematics & Computing',
  'Mechanical Engineering',
  'Textile Technology',
  'Other',
];

export const AAROGYA_POSITIONS = [
  'President',
  'Vice President',
  'General Secretary',
  'Joint Secretary',
  'Student Coordinator',
  'Mentor',
  'Technical Head',
  'Technical Lead',
  'Technical Executive',
  'Outreach Head',
  'Outreach Lead',
  'Outreach Executive',
  'Management Head',
  'Management Lead',
  'Management Executive',
  'Design Head',
  'Design Lead',
  'Design Executive',
  'Social Media Head',
  'Social Media Lead',
  'Social Media Executive',
  'Content Head',
  'Content Lead',
  'Content Executive',
  'Volunteer',
  'Other',
];

export const HALL_OF_FAME_CATEGORIES = [
  'Distinguished Leaders',
  'Outstanding Contributors',
  'Exceptional Achievers',
  'Legacy Builders',
];

export const validateClientImageFile = (file) => {
  if (!file) return 'Please select an image file.';
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    return 'Please upload a JPG, PNG, or WebP image.';
  }
  if (file.size > 5 * 1024 * 1024) {
    return 'Image file size must be 5 MB or smaller.';
  }
  return '';
};

export const formatBatchLabel = (graduationYear) =>
  graduationYear ? `Batch ${graduationYear}` : '';

export const isValidExternalUrl = (url) => {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};
