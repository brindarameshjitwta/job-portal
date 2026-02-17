import React, { useState, useEffect } from "react";
import "../styles/Filters.css";

const Filters = ({ onFilter }) => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [categories, setCategories] = useState([]);

  // Fetch available categories from Remotive API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("https://remotive.com/api/remote-jobs/categories");
        const data = await res.json();
        setCategories(data.jobs || []);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, []);

  const handleApply = () => {
    // Send filters to parent (Jobs.jsx)
    onFilter({ search, category, location });
  };

  return (
    <div className="filters-container">
      <input
        type="text"
        placeholder="Search job title..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="">All Categories</option>
        {categories.map((cat) => (
          <option key={cat.slug} value={cat.slug}>
            {cat.name}
          </option>
        ))}
      </select>

      <select value={location} onChange={(e) => setLocation(e.target.value)}>
        <option value="">All Locations</option>
<option value="Worldwide">Worldwide</option>
<option value="USA">USA Only</option>
<option value="United States">United States</option>
<option value="UK">UK</option>
<option value="Germany">Germany</option>
<option value="India">India</option>
<option value="Europe">Europe</option>
<option value="Asia">Asia</option>
<option value="Latin America">Latin America</option>
<option value="Canada">Canada</option>
<option value="Australia">Australia</option>
<option value="Singapore">Singapore</option>
      </select>

      <button onClick={handleApply}>Apply</button>
    </div>
  );
};

export default Filters;
