import { Coffee, ShoppingBag, ShoppingCart, Heart, Car } from 'lucide-react';

export const CATEGORIES = {
    foodDelivery: {
        id: 'foodDelivery',
        name: 'Food Delivery',
        icon: Coffee,
    },
    shopping: {
        id: 'shopping',
        name: 'Shopping',
        icon: ShoppingBag,
    },
    groceries: {
        id: 'groceries',
        name: 'Groceries',
        icon: ShoppingCart,
    },
    fun: {
        id: 'fun',
        name: 'Fun',
        icon: Heart,
    },
    transport: {
        id: 'transport',
        name: 'Transport',
        icon: Car,
    },
};

export const getCategoryIcon = (categoryId) => {
    return CATEGORIES[categoryId]?.icon || Coffee;
};

export const getCategoryName = (categoryId) => {
    return CATEGORIES[categoryId]?.name || categoryId;
};
