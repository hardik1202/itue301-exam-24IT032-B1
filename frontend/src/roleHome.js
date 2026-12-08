const roleHome = {
  customer: '/my-parcels',
  agent: '/agent',
  admin: '/admin'
};

export default function getRoleHome(role) {
  return roleHome[role] || '/';
}
