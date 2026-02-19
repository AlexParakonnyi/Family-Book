import React, { useEffect, useState } from "react";
import {
  Upload,
  FolderPlus,
  Search,
  Folder as FolderIcon,
  Image,
  Video,
} from "lucide-react";
import { api } from "../api";
import { MediaItem, Folder } from "../types";
import { Carousel } from "./Carousel";
import { MediaViewer } from "./MediaViewer";
import { VideoThumbnail } from "./VideoThumbnail";

export const HomePage: React.FC = () => {
  const [recentItems, setRecentItems] = useState<MediaItem[]>([]);
  const [currentPath, setCurrentPath] = useState("");
  const [folders, setFolders] = useState<Folder[]>([]);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewerState, setViewerState] = useState<{
    isOpen: boolean;
    items: MediaItem[];
    currentIndex: number;
  }>({ isOpen: false, items: [], currentIndex: 0 });
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<MediaItem[]>([]);
  const [draggedItem, setDraggedItem] = useState<{
    path: string;
    name: string;
  } | null>(null);
  const [dropTargetFolder, setDropTargetFolder] = useState<string | null>(null);
  const [ctxMenu, setCtxMenu] = useState<{
    x: number;
    y: number;
    path: string;
    name: string;
    isFolder: boolean;
  } | null>(null);

  useEffect(() => {
    loadData();
  }, [currentPath]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [recent, browse] = await Promise.all([
        api.getRecent(20),
        api.browse(currentPath),
      ]);
      setRecentItems(recent);
      setFolders(browse.folders);
      setItems(browse.items);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    try {
      await api.upload(files, currentPath);
      loadData();
    } catch (error) {
      console.error("Error uploading files:", error);
    }
  };

  const handleCreateFolder = async () => {
    const name = prompt("Введите название папки:");
    if (!name) return;

    try {
      await api.createFolder(currentPath, name);
      loadData();
    } catch (error) {
      console.error("Error creating folder:", error);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      const results = await api.search(query);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  const openViewer = (
    item: MediaItem,
    index: number,
    itemsList: MediaItem[],
  ) => {
    setViewerState({
      isOpen: true,
      items: itemsList,
      currentIndex: index,
    });
  };

  const handleDragStart = (
    e: React.DragEvent,
    itemPath: string,
    itemName: string,
  ) => {
    setDraggedItem({ path: itemPath, name: itemName });
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", itemPath);

    // Визуальная обратная связь
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = "0.5";
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    setDraggedItem(null);
    setDropTargetFolder(null);

    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = "1";
    }
  };

  const handleDragOver = (e: React.DragEvent, folderPath: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDropTargetFolder(folderPath);
  };

  const handleDragLeave = () => {
    setDropTargetFolder(null);
  };

  const handleDrop = async (e: React.DragEvent, targetFolderPath: string) => {
    e.preventDefault();
    setDropTargetFolder(null);

    if (!draggedItem) return;

    // Не перемещаем, если это та же папка
    const sourceFolderPath = draggedItem.path.substring(
      0,
      draggedItem.path.lastIndexOf("/"),
    );
    if (sourceFolderPath === targetFolderPath) {
      setDraggedItem(null);
      return;
    }

    try {
      await api.moveItem(draggedItem.path, targetFolderPath);
      setDraggedItem(null);
      loadData();
    } catch (error) {
      console.error("Error moving item:", error);
      alert("Ошибка при перемещении файла");
      setDraggedItem(null);
    }
  };

  const handleContextMenu = (
    e: React.MouseEvent,
    path: string,
    name: string,
    isFolder: boolean,
  ) => {
    e.preventDefault();
    setCtxMenu({ x: e.clientX, y: e.clientY, path, name, isFolder });
  };

  const handleDelete = async () => {
    if (!ctxMenu) return;
    const label = ctxMenu.isFolder ? "папку" : "файл";
    if (!confirm(`Удалить ${label} «${ctxMenu.name}»?`)) return;
    try {
      await api.deleteItem(ctxMenu.path);
      setCtxMenu(null);
      loadData();
    } catch (err) {
      console.error(err);
      alert("Ошибка при удалении");
    }
  };

  const displayItems = searchQuery ? searchResults : items;

  return (
    <div style={{ minHeight: "100vh", paddingBottom: "40px" }}>
      {/* Header */}
      <header
        style={{
          padding: "20px",
          background: "rgba(0, 0, 0, 0.3)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "20px",
            }}
          >
            <h1
              style={{
                fontSize: "32px",
                fontWeight: "800",
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Media Hub
            </h1>

            <div
              style={{
                display: "flex",
                gap: "12px",
                alignItems: "center",
                flex: 1,
                maxWidth: "600px",
              }}
            >
              <div style={{ position: "relative", flex: 1 }}>
                <Search
                  size={20}
                  style={{
                    position: "absolute",
                    left: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    opacity: 0.5,
                  }}
                />
                <input
                  type="text"
                  placeholder="Поиск..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px 10px 40px",
                    background: "rgba(255, 255, 255, 0.1)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    borderRadius: "8px",
                    color: "white",
                    fontSize: "14px",
                    outline: "none",
                    transition: "all 0.2s",
                  }}
                  onFocus={(e) => {
                    e.target.style.background = "rgba(255, 255, 255, 0.15)";
                    e.target.style.borderColor = "rgba(102, 126, 234, 0.5)";
                  }}
                  onBlur={(e) => {
                    e.target.style.background = "rgba(255, 255, 255, 0.1)";
                    e.target.style.borderColor = "rgba(255, 255, 255, 0.2)";
                  }}
                />
              </div>

              <label
                style={{
                  padding: "10px 16px",
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  border: "none",
                  borderRadius: "8px",
                  color: "white",
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  transition: "all 0.2s",
                  whiteSpace: "nowrap",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow =
                    "0 8px 20px rgba(102, 126, 234, 0.4)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <Upload size={18} />
                Загрузить
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  onChange={handleFileUpload}
                  style={{ display: "none" }}
                />
              </label>

              <button
                onClick={handleCreateFolder}
                style={{
                  padding: "10px 16px",
                  background: "rgba(255, 255, 255, 0.1)",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  borderRadius: "8px",
                  color: "white",
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  transition: "all 0.2s",
                  whiteSpace: "nowrap",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background =
                    "rgba(255, 255, 255, 0.15)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <FolderPlus size={18} />
                Папка
              </button>
            </div>
          </div>

          {/* Breadcrumbs */}
          {currentPath && (
            <div
              style={{
                marginTop: "16px",
                display: "flex",
                gap: "8px",
                alignItems: "center",
              }}
            >
              <button
                onClick={() => setCurrentPath("")}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "rgba(255, 255, 255, 0.7)",
                  cursor: "pointer",
                  fontSize: "14px",
                  padding: "4px 8px",
                  borderRadius: "4px",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                  e.currentTarget.style.color = "white";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "rgba(255, 255, 255, 0.7)";
                }}
              >
                Главная
              </button>
              <span style={{ opacity: 0.5 }}>/</span>
              <span style={{ fontSize: "14px", opacity: 0.9 }}>
                {currentPath.split("/").pop()}
              </span>
            </div>
          )}
        </div>
      </header>

      <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "40px 0" }}>
        {!searchQuery && currentPath === "" && (
          <Carousel
            title="Недавние"
            items={recentItems}
            onItemClick={(item, index) => openViewer(item, index, recentItems)}
          />
        )}

        {/* Folders */}
        {folders.length > 0 && !searchQuery && (
          <div style={{ padding: "0 20px", marginBottom: "40px" }}>
            <h2
              style={{
                fontSize: "24px",
                fontWeight: "700",
                marginBottom: "20px",
              }}
            >
              Папки
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                gap: "16px",
              }}
            >
              {folders.map((folder) => (
                <div
                  key={folder.id}
                  onClick={(e) => {
                    if (!(e.target as HTMLElement).closest("[data-no-click]")) {
                      setCurrentPath(folder.path);
                    }
                  }}
                  onContextMenu={(e) =>
                    handleContextMenu(e, folder.path, folder.name, true)
                  }
                  onDragOver={(e) => handleDragOver(e, folder.path)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, folder.path)}
                  style={{
                    background:
                      dropTargetFolder === folder.path
                        ? "rgba(102, 126, 234, 0.2)"
                        : "rgba(255, 255, 255, 0.05)",
                    border:
                      dropTargetFolder === folder.path
                        ? "2px solid rgba(102, 126, 234, 0.6)"
                        : "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "12px",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    overflow: "hidden",
                  }}
                  onMouseEnter={(e) => {
                    if (dropTargetFolder !== folder.path) {
                      e.currentTarget.style.background =
                        "rgba(255, 255, 255, 0.08)";
                      e.currentTarget.style.transform = "translateY(-4px)";
                      e.currentTarget.style.borderColor =
                        "rgba(102, 126, 234, 0.3)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (dropTargetFolder !== folder.path) {
                      e.currentTarget.style.background =
                        "rgba(255, 255, 255, 0.05)";
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.borderColor =
                        "rgba(255, 255, 255, 0.1)";
                    }
                  }}
                >
                  {/* Превью — всегда сетка 2x2 */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gridTemplateRows: "1fr 1fr",
                      gap: "2px",
                      aspectRatio: "1",
                      background: "rgba(255, 255, 255, 0.03)",
                      overflow: "hidden",
                    }}
                  >
                    {Array.from({ length: 4 }).map((_, i) => {
                      const thumb = folder.thumbnails[i];
                      const isVideo =
                        thumb && /\.(mp4|webm|mov|avi|mkv)$/i.test(thumb);
                      return (
                        <div
                          key={i}
                          style={{
                            background: "rgba(255, 255, 255, 0.04)",
                            overflow: "hidden",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            position: "relative",
                          }}
                        >
                          {thumb ? (
                            isVideo ? (
                              <VideoThumbnail
                                src={thumb}
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                }}
                              />
                            ) : (
                              <img
                                src={`http://localhost:3000${thumb}`}
                                alt=""
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                }}
                              />
                            )
                          ) : (
                            <FolderIcon size={20} style={{ opacity: 0.15 }} />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Информация о папке */}
                  <div style={{ padding: "12px 16px" }}>
                    <div
                      style={{
                        fontWeight: "600",
                        fontSize: "14px",
                        marginBottom: "4px",
                      }}
                    >
                      {folder.name}
                    </div>
                    <div style={{ fontSize: "12px", opacity: 0.6 }}>
                      {folder.itemCount}{" "}
                      {folder.itemCount === 1
                        ? "элемент"
                        : folder.itemCount >= 2 && folder.itemCount <= 4
                          ? "элемента"
                          : "элементов"}
                    </div>
                  </div>

                  {/* Индикатор drop zone */}
                  {dropTargetFolder === folder.path && (
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background: "rgba(102, 126, 234, 0.15)",
                        border: "2px solid rgba(102, 126, 234, 0.7)",
                        borderRadius: "12px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        pointerEvents: "none",
                        fontSize: "14px",
                        fontWeight: "600",
                        color: "rgba(150, 170, 255, 1)",
                        backdropFilter: "blur(2px)",
                        gap: "8px",
                      }}
                    >
                      ↓ Переместить сюда
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Media Grid */}
        {displayItems.length > 0 && (
          <div style={{ padding: "0 20px" }}>
            <h2
              style={{
                fontSize: "24px",
                fontWeight: "700",
                marginBottom: "20px",
              }}
            >
              {searchQuery
                ? `Результаты поиска (${displayItems.length})`
                : "Все файлы"}
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                gap: "16px",
              }}
            >
              {displayItems.map((item, index) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, item.path, item.name)}
                  onDragEnd={handleDragEnd}
                  onContextMenu={(e) =>
                    handleContextMenu(e, item.path, item.name, false)
                  }
                  onClick={(e) => {
                    if (!(e.target as HTMLElement).closest("[data-no-click]")) {
                      openViewer(item, index, displayItems);
                    }
                  }}
                  style={{
                    aspectRatio: "1",
                    borderRadius: "12px",
                    overflow: "hidden",
                    cursor:
                      draggedItem?.path === item.path ? "grabbing" : "grab",
                    position: "relative",
                    background:
                      "linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%)",
                    transition: "all 0.3s",
                    animation: "scaleIn 0.3s ease-out",
                    animationDelay: `${index * 0.02}s`,
                    animationFillMode: "both",
                  }}
                  onMouseEnter={(e) => {
                    if (draggedItem?.path !== item.path) {
                      e.currentTarget.style.transform = "scale(1.05)";
                      e.currentTarget.style.boxShadow =
                        "0 20px 40px rgba(0, 0, 0, 0.5)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  {item.type === "image" ? (
                    <img
                      src={`http://localhost:3000${item.url}`}
                      alt={item.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        pointerEvents: "none",
                      }}
                    />
                  ) : (
                    <>
                      <VideoThumbnail
                        src={item.url}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                          background: "rgba(0, 0, 0, 0.6)",
                          borderRadius: "50%",
                          width: "48px",
                          height: "48px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          backdropFilter: "blur(5px)",
                          pointerEvents: "none",
                        }}
                      >
                        <Video size={24} style={{ opacity: 0.9 }} />
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && displayItems.length === 0 && folders.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "60px 20px",
              opacity: 0.6,
            }}
          >
            <p style={{ fontSize: "18px" }}>
              {searchQuery
                ? "Ничего не найдено"
                : "Загрузите файлы, чтобы начать"}
            </p>
          </div>
        )}
      </div>

      {viewerState.isOpen && (
        <MediaViewer
          items={viewerState.items}
          currentIndex={viewerState.currentIndex}
          onClose={() => setViewerState({ ...viewerState, isOpen: false })}
          onNavigate={(index) =>
            setViewerState({ ...viewerState, currentIndex: index })
          }
        />
      )}

      {/* Контекстное меню удаления */}
      {ctxMenu && (
        <>
          {/* Оверлей для закрытия по клику снаружи */}
          <div
            style={{ position: "fixed", inset: 0, zIndex: 998 }}
            onClick={() => setCtxMenu(null)}
            onContextMenu={(e) => {
              e.preventDefault();
              setCtxMenu(null);
            }}
          />
          <div
            style={{
              position: "fixed",
              left: ctxMenu.x,
              top: ctxMenu.y,
              zIndex: 999,
              background: "rgba(18, 18, 24, 0.97)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "10px",
              padding: "6px",
              minWidth: "180px",
              boxShadow: "0 12px 40px rgba(0,0,0,0.6)",
              animation: "scaleIn 0.12s ease-out",
            }}
          >
            <div
              style={{
                padding: "7px 12px",
                fontSize: "12px",
                color: "rgba(255,255,255,0.4)",
                userSelect: "none",
                borderBottom: "1px solid rgba(255,255,255,0.08)",
                marginBottom: "4px",
              }}
            >
              {ctxMenu.name}
            </div>
            <button
              onClick={handleDelete}
              style={{
                width: "100%",
                padding: "9px 12px",
                background: "transparent",
                border: "none",
                borderRadius: "6px",
                color: "#ff6b6b",
                fontSize: "14px",
                fontWeight: "500",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                transition: "background 0.15s",
                textAlign: "left",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255,107,107,0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
              }}
            >
              🗑 Удалить {ctxMenu.isFolder ? "папку" : "файл"}
            </button>
          </div>
        </>
      )}
    </div>
  );
};
