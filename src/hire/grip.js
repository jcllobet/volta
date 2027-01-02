export const PALM = .071;
export const WRIST = [-.0608, .0525, .0487];
export const WRIST_RADII = [.0271, .0196];
export const FOREARM = [-.776, .237, .587];
export const INDEX = [[.0182, .0321, -.0294], [.0584, .0142, -.0321], [.0684, -.0058, -.0327], [.0644, -.0216, -.0309]];
export const PIVOT = [-.018, .026, -.004];
export const HINGE = [.006, .004];
export const PULL = .087;
export const BLADE = [
  [.002, .002, 0, .0062, .012], [.018, .018, 0, .0061, .009],
  [.030, .060, -.002, .0064, .0054], [.031, .110, -.004, .0061, .005],
  [.028, .143, -.005, .006, .0052], [.0265, .152, -.005, .0048, .0047],
];
export const rubber = u => .0178 + .0012 * Math.max(0, Math.min(1, (u - .11) / .03));
