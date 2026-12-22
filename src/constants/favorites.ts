/**
 * Shared by the About page and the homepage "Who I am" section, so the two
 * can never drift apart.
 */
export interface PersonalFavorite {
  label: string;
  value: string;
}

export const PERSONAL_FAVORITES: PersonalFavorite[] = [
  {
    label: "Favorite band",
    value: "Arctic Monkeys"
  },
  {
    label: "Favorite TV shows",
    value: "One Piece / SpongeBob (tied)"
  },
  {
    label: "Favorite comedy show",
    value: "Portlandia"
  },
  {
    label: "Favorite city",
    value: "Pasadena, CA"
  },
  {
    label: "Favorite coffee",
    value: "Rose City Coffee Co."
  },
  {
    label: "Camera",
    value: "Fujifilm XT30 II"
  },
  {
    label: "Favorite programming language",
    value: "Python for thinking, TypeScript for shipping"
  },
  {
    label: "Preferred internet policy",
    value: "Open, Free, Neutral"
  },
  {
    label: "Religious views",
    value: "Agnostic (but love learning about religion)"
  },
  {
    label: "Weird skill",
    value: "I can name a film from a single frame"
  },
];
