import { pgTable, serial, text, integer, timestamp, decimal } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// 1. CUSTOMERS TABLE
export const customers = pgTable('customers', {
  id: serial('id').primaryKey(), // Primary Key: Unique ID for every customer
  name: text('name').notNull(),  // .notNull() means this field cannot be empty
  phone: text('phone').notNull().unique(), // .unique() ensures no two customers have the same email
  createdAt: timestamp('created_at').defaultNow(), // Automatically sets the time of creation
});

// 2. ORDERS TABLE
export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  // FOREIGN KEY: This links the order to a customer.
  // .references(() => customers.id) is the 'glue' that connects these tables.
  customerId: integer('customer_id').references(() => customers.id, { onDelete: 'cascade' }),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(), // Decimal for currency (e.g., 99.99)
  status: text('status').default('pending'), // 'pending', 'shipped', 'completed'
  createdAt: timestamp('created_at').defaultNow(),
});

// 3. RELATIONS (Drizzle-specific Magic)
// This doesn't change the database; it tells Drizzle how to fetch data together.
export const customersRelations = relations(customers, ({ many }) => ({
  orders: many(orders), // Tells Drizzle: "A customer can have MANY orders"
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id],
  }), // Tells Drizzle: "An order belongs to ONE customer"
}));