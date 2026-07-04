import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [debounceValue, setDebounceValue] = useState("");
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounceValue(search);
    }, 2000);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const fetchProductData = async () => {
      setError(null);
      setLoading(true);
      try {
        const [branch1, branch2, branch3] = await Promise.all([
          fetch("/api/branch1.json").then((response) => {
            if (!response.ok) {
              throw new Error("First branch API failed");
            }
            return response.json();
          }),
          fetch("/api/branch2.json").then((response) => {
            if (!response.ok) {
              throw new Error("Second branch API failed");
            }
            return response.json();
          }),
          fetch("/api/branch3.json").then((response) => {
            if (!response.ok) {
              throw new Error("Third branch API failed");
            }
            return response.json();
          }),
        ]);
        const allProductsData = [...branch1, ...branch2, ...branch3];
        setProducts(allProductsData);
        const Total = getTotalRevenue(branch1, branch2, branch3);
        setTotalRevenue(Total);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProductData();
  }, []);

  useEffect(() => {
    const filterProducts = products.filter((product) =>
      product.product_name.toLowerCase().includes(debounceValue.toLowerCase()),
    );
    setFilteredProducts(filterProducts);
  }, [products, debounceValue]);

  const formatNumber = () => {
    return filteredProducts.reduce((total, prod) => {
      return total + Number(prod.revenue);
    }, 0);
  };

  const getTotalRevenue = (branch1, branch2, branch3) => {
    const api1 = branch1.map((prod) => prod.product_name);
    const api2 = branch2.map((prod) => prod.product_name);
    const api3 = branch3.map((prod) => prod.product_name);

    const commonData = api1.filter(
      (name) => api2.includes(name) && api3.includes(name),
    );

    const totalRevenue = commonData.reduce((sum, name) => {
      const prod_revenue1 =
        branch1.find((prod) => prod.product_name === name)?.revenue || 0;
      const prod_revenue2 =
        branch2.find((prod) => prod.product_name === name)?.revenue || 0;
      const prod_revenue3 =
        branch3.find((prod) => prod.product_name === name)?.revenue || 0;

      return (
        sum +
        Number(prod_revenue1) +
        Number(prod_revenue2) +
        Number(prod_revenue3)
      );
    }, 0);

    return totalRevenue;
  };

  return (
    <>
      <section id="center">
        <div className="container">
          <h1>Revenue Aggregator Web App</h1>
          <input
            type="text"
            placeholder="Search Table Data...."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="table-container">
            {loading && <p>Loading....</p>}
            {error && <p style={{ color: "red" }}>{error.message}</p>}
            <table border="1">
              <thead>
                <tr>
                  <th>Product name</th>
                  <th>Total revenue</th>
                </tr>
              </thead>
              {!error && !loading && (
                <tbody>
                  {filteredProducts.map((product, idx) => (
                    <tr key={`${product.id}${idx}`}>
                      <td>{product.product_name}</td>
                      <td>{product.revenue}</td>
                    </tr>
                  ))}
                  <tr>
                    <td style={{ fontWeight: "bold" }}>
                      Total of Merged Products
                    </td>
                    <td style={{ fontWeight: "bold" }}>{totalRevenue}</td>
                  </tr>
                </tbody>
              )}
              <tfoot>
                <tr>
                  <td style={{ fontWeight: "bold" }}>Total</td>
                  <td style={{ fontWeight: "bold" }}>{formatNumber()}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
export default App;
