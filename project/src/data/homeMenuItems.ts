export interface HomeMenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  rating: number;
  tag: string;
}

export const homeMenuItemsByCategory: Record<string, HomeMenuItem[]> = {
  starters: [
    {
      id: 1,
      name: "Burger",
      description: "Juicy patty in soft bun",
      price: 299,
      rating: 4.8,
      tag: "Best Seller",
      image:
        "https://insanelygoodrecipes.com/wp-content/uploads/2020/10/Hamburger-with-Fresh-Vegetables.png",
    },
    {
      id: 2,
      name: "Pizza",
      description: "Cheesy crispy topped delight",
      price: 249,
      rating: 4.7,
      tag: "Hot",
      image:
        "https://i.pinimg.com/736x/95/9d/07/959d075f1d43263e53f1bbff0dee4baf.jpg",
    },
    {
      id: 3,
      name: "Noodles",
      description: "Saucy spicy stir-fried strands",
      price: 349,
      rating: 4.6,
      tag: "Popular",
      image:
        "https://i.pinimg.com/736x/f9/8c/0e/f98c0e31d5b512767447af7b1d35ac61.jpg",
    },
    {
      id: 4,
      name: "Pav Bhaji",
      description: "Buttery spicy mashed vegetables",
      price: 229,
      rating: 4.9,
      tag: "New",
      image:
        "https://images.pexels.com/photos/5410400/pexels-photo-5410400.jpeg?auto=compress&cs=tinysrgb&w=500",
    },
  ],

  maincourse: [
    {
      id: 5,
      name: "Veg Biryani",
      description: "Aromatic spiced rice with vegetables",
      price: 399,
      rating: 4.9,
      tag: "Best Seller",
      image:
        "https://i.pinimg.com/736x/2d/23/83/2d238302ba93305b76ce9017de063cab.jpg",
    },
    {
      id: 6,
      name: "Shahi Paneer",
      description: "Rich creamy paneer with roti",
      price: 349,
      rating: 4.8,
      tag: "Premium",
      image:
        "https://i.pinimg.com/736x/2e/f7/57/2ef757a94d658cc1b58ca352630debf6.jpg",
    },
    {
      id: 7,
      name: "Dal Bati",
      description: "Smoky lentils with baked wheat balls",
      price: 279,
      rating: 4.7,
      tag: "Rajasthani",
      image:
        "https://i.pinimg.com/736x/96/ab/cb/96abcbb605d6bb0f3e20c58afe9cb96a.jpg",
    },
    {
      id: 8,
      name: "Chole Bhature",
      description: "Spicy chickpeas with fluffy bread",
      price: 299,
      rating: 4.6,
      tag: "Popular",
      image:
        "https://i.pinimg.com/736x/37/5d/3b/375d3b1b6159172160c7bdbcdaffcbbe.jpg",
    },
  ],

  desserts: [
    {
      id: 9,
      name: "Gulab Jamun",
      description: "Milk-solid balls in sugar syrup",
      price: 149,
      rating: 4.9,
      tag: "Sweet",
      image:
        "https://i.pinimg.com/736x/d7/57/aa/d757aaadf9cb57a72ee0143984c7338b.jpg",
    },
    {
      id: 10,
      name: "Kheer",
      description: "Creamy rice pudding with nuts",
      price: 139,
      rating: 4.7,
      tag: "Classic",
      image:
        "https://i.pinimg.com/1200x/a1/12/02/a11202077fa9c8beee302a94cb62160b.jpg",
    },
    {
      id: 11,
      name: "Ras Malai",
      description: "Soft paneer discs in saffron milk",
      price: 139,
      rating: 4.8,
      tag: "Premium",
      image:
        "https://i.pinimg.com/736x/eb/f2/22/ebf222edc23a0f2414cbb2050bf67ee6.jpg",
    },
    {
      id: 12,
      name: "Rasgulla",
      description: "Spongy cottage cheese balls",
      price: 139,
      rating: 4.6,
      tag: "Soft",
      image:
        "https://i.pinimg.com/736x/31/fb/61/31fb61d23d041061c567d304d80b36b2.jpg",
    },
  ],

  drinks: [
    {
      id: 13,
      name: "Mango Juice",
      description: "Sweet mango drink",
      price: 99,
      rating: 4.8,
      tag: "Fresh",
      image:
        "https://i.pinimg.com/736x/ee/a6/f7/eea6f79fe565f6eec6ba355d794c3d97.jpg",
    },
    {
      id: 14,
      name: "Lassi",
      description: "Traditional yogurt drink",
      price: 49,
      rating: 4.9,
      tag: "Cool",
      image:
        "https://i.pinimg.com/736x/ac/29/6b/ac296bc007f7d3f127daed3b0a181a38.jpg",
    },
    {
      id: 15,
      name: "Masala Chai",
      description: "Indian spiced tea",
      price: 49,
      rating: 4.7,
      tag: "Hot",
      image:
        "https://i.pinimg.com/736x/19/be/10/19be10b3f34cad7a6f7434eb3d7c5135.jpg",
    },
    {
      id: 16,
      name: "Chaas",
      description: "Traditional buttermilk",
      price: 49,
      rating: 4.6,
      tag: "Healthy",
      image:
        "https://i.pinimg.com/1200x/93/ea/a4/93eaa4bdc21f9bacbaae17269b697199.jpg",
    },
  ],
};

export const allHomeMenuItems: HomeMenuItem[] = Object.values(
  homeMenuItemsByCategory
).flat();
