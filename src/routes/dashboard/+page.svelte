<script lang="ts">
  // 1. 'data' is a special "prop". SvelteKit automatically fills this 
  // with whatever you returned from the 'load' function in +page.server.ts.
  export let data;

  // 2. 'form' contains the result of an "Action" (like success or error messages).
  export let form;
</script>

<main style="max-width: 800px; margin: 0 auto; font-family: sans-serif;">
  <h1>Dashboard</h1>

  <section style="background: #f4f4f4; padding: 20px; border-radius: 8px; margin-bottom: 40px;">
    <h2>Add New Customer</h2>
    
    <form method="POST" action="?/createCustomer">
      <div style="margin-bottom: 10px;">
        <label for="name">Name:</label><br />
        <input type="text" name="name" id="name" required />
      </div>

      <div style="margin-bottom: 10px;">
        <label for="phone">Phone Number:</label><br />
        <input type="text" name="phone" id="phone" required />
      </div>

      <button type="submit">Add Customer</button>
    </form>

    {#if form?.message}
      <p style="color: red;">{form.message}</p>
    {:else if form?.success}
      <p style="color: green;">Customer added successfully!</p>
    {/if}
  </section>

  <section>
    <h2>Customer List</h2>
    {#if data.customers.length === 0}
      <p>No customers found in the warehouse.</p>
    {:else}
      <ul>
        {#each data.customers as customer (customer.id)}
          <li style="margin-bottom: 20px; border-bottom: 1px solid #ddd; padding-bottom: 10px;">
            <strong>{customer.name}</strong> — {customer.phone}

            <form action="?/createOrder" method="POST"style="display: inline-block; margin-left: 10px;">
              <input type="hidden" name="customerId" value={customer.id}>

              <input type="number" name="amount" step="1000" placeholder="Order Amount" required>
              <button type="submit">Add Order</button>
            </form>
            
            <div style="margin-left: 20px; font-size: 0.9em; color: #666;">
              <strong>Orders:</strong>
              {#if customer.orders.length === 0}
                <span> No orders yet.</span>
              {:else}
                <ul>
                  {#each customer.orders as order (order.id)}
                    <li>Order #{order.id}: ₦{order.amount} ({order.status})</li>
                  {/each}
                </ul>
              {/if}
            </div>
          </li>
        {/each}
      </ul>
    {/if}
  </section>
</main>