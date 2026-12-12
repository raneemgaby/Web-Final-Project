export const mealCategories = [
  {
    name: "Standard Meal",
    dishes: [
      { name: "Beef Steak", halal: true, price: 18 },
      { name: "Grilled Chicken", halal: true, price: 12 },
      { name: "Baked Salmon", halal: true, price: 16 },
      { name: "Roasted Pork", halal: false, price: 14 }
    ]
  },
  {
    name: "Vegetarian Meal",
    dishes: [
      { name: "Mushroom Risotto", price: 11 },
      { name: "Vegetable Pasta", price: 10 },
      { name: "Vegetable Curry", price: 10 },
      { name: "Mediterranean Salad", price: 8 }
    ]
  }
];

export const mealOptions = [
  "No Meal",
  ...mealCategories.flatMap(category =>
    category.dishes.map(dish => dish.name)
  )
];

export function getMealPrice(mealName) {
  for (const category of mealCategories) {
    const dish = category.dishes.find(
      dish => dish.name === mealName
    );

    if (dish) {
      return dish.price;
    }
  }

  return 0;
}

export function calculateTotalMealPrice(selectedMeals) {
  return selectedMeals.reduce(
    (total, meal) => total + getMealPrice(meal),
    0
  );
}