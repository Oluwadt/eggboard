// 1. We import 'db', which is our "conveyor belt" connection to Postgres.
import { db } from '$lib/server/db';

// 2. We import 'customers', the "map" or blueprint of our table.
import { customers, orders } from '$lib/server/db/schema';

// 3. 'fail' is a helper to send a "Something went wrong" message back to the UI.
import { fail } from '@sveltejs/kit';

// 4. These are 'Types'. They act as a checklist to ensure we don't make typos.
import type { Actions, PageServerLoad } from './$types';

/**
 * PART 1: THE LOAD FUNCTION (Reading Data)
 * This runs every time a user navigates to the dashboard page.
 */
export const load: PageServerLoad = async () => {
  // 5. 'await' tells the code: "Wait for the database to finish finding the data."
  // 6. 'db.query.customers' is the easy way to ask for customer data.
  const allCustomers = await db.query.customers.findMany({
    // 7. 'with' is a Relational Query. It tells Drizzle to also grab every 
    // order linked to that customer so we don't have to do a second query.
    with: {
      orders: true, 
    }
  });

  // 8. We return the data inside an object. The UI (+page.svelte) will 
  // receive this as a variable named 'data'.
  return {
    customers: allCustomers 
  };
};

/**
 * PART 2: THE ACTIONS (Writing Data)
 * This runs ONLY when a user submits a <form> on this page.
 */
export const actions: Actions = {
  // 9. 'default' is the name of the action. It handles standard form submissions.
  createCustomer: async ({ request }) => {
    // 10. 'request.formData()' grabs all the text the user typed into the form inputs.
    const data = await request.formData();
    
    // 11. We pull specific fields out by their 'name' attribute in the HTML.
    const name = data.get('name') as string;
    const phone = data.get('phone') as string;

    // 12. VALIDATION: If the user left a field blank, we stop here.
    // '400' is the standard internet code for "Bad Request."
    if (!name || !phone) {
      return fail(400, { message: 'All fields are required' });
    }

    // 13. This is the INSERT command. It adds a new row to your Postgres warehouse.
    // It maps our JavaScript variables (name, phone) to the SQL columns.
    try {
      // 10. We perform the database insert.
      await db.insert(customers).values({
        name: name,
        phone: phone,
      });

      // 11. Return success. SvelteKit will automatically re-run 'load' now!
      return { success: true };
    } catch (error) {
      // 12. If something goes wrong (like a database crash), we catch it here.
      return fail(500, { message: 'Database error occurred.' });
    }
  },

  // We add a NEW action called 'createOrder'
  createOrder: async ({ request }) => {
    const formData = await request.formData();
    // We get the amount, and the ID of the customer who made the order
    const amount = formData.get('amount') as string;
    const customerId = formData.get('customerId') as string;

    if (!amount || !customerId) return fail(400, { message: 'Missing order data' });

    // Insert into the 'orders' table. 
    // We convert strings to numbers because the DB expects numbers.
    await db.insert(orders).values({
      amount: parseFloat(amount),
      customerId: parseInt(customerId)
    });

    return { success: true };
  }
};