window.listingsManager = {
  async getAll() {
    const res = await fetch('/api/listings');
    return res.json();
  },

  async createListing(listingData) {
    const token = localStorage.getItem('token');
    const res = await fetch('/api/listings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(listingData),
    });
    return res.json();
  },
};
