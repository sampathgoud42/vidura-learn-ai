import { L, M } from './helpers.js';

export default {
  id: 'story',
  title: 'Story Concepts',
  short: 'Stories',
  tagline: 'Big ideas told as short stories: follow a person through every hop.',
  hue: 300,
  icon: '❖',
  modules: [
    M('story-api', 'STORY 01', 'The Journey of an API Request', 'Sampath orders a saree online: follow the click through DNS, TLS, a load balancer, a server and a database, and back.', [
      L('story-request', 'The Journey of an API Request: From Click to Response', 'B', 14, 'Sampath taps "Place order" on a phone. In under a second, the request crosses the internet, is protected, balanced, processed, stored and answered.',
        ['Sampath\'s phone', 'DNS resolver', 'Load balancer', 'App server', 'Database'],
        [
          ['The tap', 0, 0, 'tap', 'Sampath has chosen a silk saree and taps "Place order". The shopping app prepares a POST /orders request.'],
          ['Where is the shop?', 0, 1, 'shop.example?', 'The phone asks a DNS resolver for the shop\'s address. A cached answer comes back in milliseconds.'],
          ['An address', 1, 0, '203.0.113.10', 'The resolver returns the IP of the shop\'s public load balancer.'],
          ['Opening a line', 0, 2, 'SYN', 'The phone opens a TCP connection: SYN, SYN-ACK, ACK.'],
          ['Speaking privately', 0, 2, 'TLS hello', 'TLS checks the shop\'s certificate and agrees encryption keys, so nobody in the café Wi-Fi can read the order.'],
          ['The order travels', 0, 2, 'POST /orders', 'The encrypted request arrives at the load balancer.'],
          ['Choosing a server', 2, 3, 'forward', 'The balancer picks a healthy server with the fewest active connections.'],
          ['Checking the ticket', 3, 3, 'JWT', 'The server verifies Sampath\'s login token and validates the order.'],
          ['Is it in stock?', 3, 4, 'SELECT stock', 'The server checks stock in the database.'],
          ['Writing it down', 3, 4, 'BEGIN … COMMIT', 'In one transaction it reserves the saree and records the order.'],
          ['Confirmed', 4, 3, 'order #4821', 'The database confirms the write.'],
          ['The answer', 3, 2, '201 Created', 'The server responds with the new order id.'],
          ['Home again', 2, 0, '201 + body', 'The response returns over the same encrypted connection.'],
          ['Done', 0, 0, '✓', 'Sampath sees "Order placed!" About 300 ms have passed, and every hop did a specific job.'],
        ],
        ['DNS → TCP → TLS → LB → server → DB → back.', 'Each hop adds latency and a failure point.', 'Encryption protects data in transit.'],
        ['What does the load balancer do in Sampath\'s journey?', ['Stores the order', 'Picks a healthy server to handle the request', 'Translates the domain name', 'Encrypts the database'], 1, 'Distribution and health checking.'],
        'what happens when you type a URL in the browser'),
    ]),
  ],
};
