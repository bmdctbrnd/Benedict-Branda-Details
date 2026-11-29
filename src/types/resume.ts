export type SkillGroup = {
  name: string;
  items: string[];
};

export type ExperienceRole = {
  title: string;
  employer: string;
  tenure?: string;
  responsibilities: string[];
};

export type Education = {
  school: string;
  degree: string;
  years: string;
};

export type Contact = {
  name: string;
  phone: string;
  email: string;
  location: string;
  linkedin: string;
  github: string;
};

export type Resume = {
  name: string;
  title: string;
  summary: string;
  profileImage: string;
  contact: Contact;
  education: Education;
  skills: SkillGroup[];
  experience: ExperienceRole[];
  contactNote: string;
};
