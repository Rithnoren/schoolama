export type Parent = {
  id: string;
  username?: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone: string;
  address: string;
  students: { id: string; name: string }[];
};
