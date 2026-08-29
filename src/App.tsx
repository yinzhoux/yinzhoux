import { Route, Routes } from "react-router-dom";
import { AppProvider } from "./state";
import { Header } from "./components/Header";
import { Feed } from "./components/Feed";
import { SavedFeed } from "./components/SavedFeed";
import { ArticleDetail } from "./components/ArticleDetail";

export default function App() {
  return (
    <AppProvider>
      <div className="app">
        <Header />
        <main className="content">
          <Routes>
            <Route path="/" element={<Feed />} />
            <Route path="/saved" element={<SavedFeed />} />
            <Route path="/a/:id" element={<ArticleDetail />} />
          </Routes>
        </main>
        <footer className="footer">
          微知 · 每天几分钟，只摄入有营养的知识 · Demo
        </footer>
      </div>
    </AppProvider>
  );
}
