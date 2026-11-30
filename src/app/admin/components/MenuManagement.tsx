
"use client";

export type MenuItem = {
  id: number;
  name: string;
  price: number | string;
  description: string;
  image_url: string | null;
  category: string;
  is_available?: boolean;
};

export type DishImageResult = {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
};

export type SortOption =
  | "newest"
  | "oldest"
  | "price-low"
  | "price-high"
  | "name";

type MenuManagementProps = {
  [key: string]: any;
};

export default function MenuManagement(props: MenuManagementProps) {
  const {
    cardClass,
    inputClass,
    items,
    editingId,
    name,
    setName,
    category,
    setCategory,
    categories,
    price,
    setPrice,
    description,
    setDescription,
    autoImageLoading,
    imageResults,
    selectedImageName,
    imageUrl,
    manualImage,
    setManualImage,
    setImageUrl,
    setPreviewUrl,
    setSelectedImageName,
    setMessage,
    setError,
    previewUrl,
    uploading,
    handleImageChange,
    submitting,
    handleSubmit,
    resetForm,
    filteredItems,
    fetchMenu,
    refreshing,
    searchTerm,
    setSearchTerm,
    categoryFilter,
    setCategoryFilter,
    filter,
    setFilter,
    sortBy,
    setSortBy,
    loading,
    currency,
    handleAvailabilityToggle,
    updatingAvailabilityId,
    handleEdit,
    handleDelete,
    deletingId,
    setImageResults,
  } = props;

  return (
    <section>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
        <div>
          <p className="text-[#c6aa79] text-xs tracking-[4px]">
            RESTAURANT CATALOG
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif mt-3">
            Menu Management
          </h2>
          <p className="text-gray-500 text-sm mt-2">
            Add, update, search and manage your menu items.
          </p>
        </div>

        <div className="text-sm text-gray-400">
          Total items:{" "}
          <span className="text-[#c6aa79] font-semibold">
            {items.length}
          </span>
        </div>
      </div>

      <div className="grid xl:grid-cols-3 gap-6">
        {/* FORM */}
        <div className={`${cardClass} xl:col-span-1 h-fit`}>
          <p className="text-[#c6aa79] text-xs tracking-[3px]">
            {editingId !== null ? "UPDATE ITEM" : "NEW ENTRY"}
          </p>

          <h3 className="text-2xl font-serif mt-2 mb-6">
            {editingId !== null ? "Edit Menu Item" : "Add Menu Item"}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-xs text-gray-400 block mb-2">
                ITEM NAME
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Chicken Burger"
                required
                maxLength={100}
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-2">
                CATEGORY
              </label>
              <input
                list="savora-categories"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Select or type a category"
                maxLength={100}
                required
                className={inputClass}
              />

              <datalist id="savora-categories">
                {categories.map((cat: string) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-2">
                PRICE (PKR)
              </label>
              <input
                type="number"
                min="0.01"
                max="10000000"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="450"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-2">
                DESCRIPTION
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your menu item..."
                rows={4}
                maxLength={1000}
                className={inputClass}
              />
              <p className="text-right text-[10px] text-gray-600 mt-1">
                {description.length}/1000
              </p>
            </div>

            {/* AUTOMATIC IMAGE SEARCH */}
            <div>
              <label className="text-xs text-gray-400 block mb-2">
                DISH IMAGE
              </label>

              <div className="mb-3 rounded-xl border border-[#c6aa79]/20 bg-[#11120f] p-3">
                <p className="text-xs text-[#c6aa79] font-semibold">
                  AUTOMATIC IMAGE SEARCH
                </p>

                <p className="text-xs text-gray-400 mt-1">
                  Enter a dish name to find matching images. Select
                  the correct image below.
                </p>

                {autoImageLoading && (
                  <p className="text-xs text-yellow-400 mt-3">
                    Searching dish images...
                  </p>
                )}

                {!autoImageLoading && imageResults.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs text-gray-400 mb-3">
                      {selectedImageName
                        ? `Selected: ${selectedImageName}`
                        : "Choose the correct dish image:"}
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {imageResults.map((result: DishImageResult) => {
                        const selected =
                          imageUrl === result.strMealThumb &&
                          !manualImage;

                        return (
                          <button
                            key={result.idMeal}
                            type="button"
                            onClick={() => {
                              setManualImage(false);
                              setImageUrl(result.strMealThumb);
                              setPreviewUrl(result.strMealThumb);
                              setSelectedImageName(result.strMeal);
                              setMessage(
                                `Image selected: ${result.strMeal}`
                              );
                              setError("");
                            }}
                            className={`overflow-hidden rounded-xl border text-left transition ${
                              selected
                                ? "border-[#c6aa79] ring-2 ring-[#c6aa79]/40"
                                : "border-white/10 hover:border-[#c6aa79]/60"
                            }`}
                          >
                            <img
                              src={result.strMealThumb}
                              alt={result.strMeal}
                              className="w-full h-24 object-cover"
                            />

                            <span className="block p-2 text-[11px] text-gray-300 truncate">
                              {result.strMeal}
                            </span>

                            {selected && (
                              <span className="block px-2 pb-2 text-[10px] text-green-400">
                                ✓ Selected
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {!autoImageLoading &&
                  imageResults.length === 0 &&
                  name.trim() &&
                  !editingId &&
                  !manualImage &&
                  !imageUrl && (
                    <p className="text-xs text-gray-500 mt-3">
                      No suggestions yet. Try another dish name or
                      upload an image below.
                    </p>
                  )}
              </div>

              <label
                htmlFor="dish-image"
                className="flex flex-col items-center justify-center w-full min-h-[110px] border border-dashed border-[#c6aa79]/40 rounded-xl bg-[#11120f] cursor-pointer hover:bg-white/5 p-4"
              >
                <span className="text-2xl text-[#c6aa79]">↑</span>

                <span className="text-sm text-gray-300 mt-2">
                  {uploading
                    ? "Uploading image..."
                    : "Choose or replace dish image"}
                </span>

                <span className="text-xs text-gray-500 mt-1">
                  Manual upload: JPG, PNG or WebP · Max 5 MB
                </span>

                <input
                  id="dish-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  disabled={uploading || submitting}
                  className="hidden"
                />
              </label>

              {previewUrl && (
                <div className="mt-4">
                  <p className="text-xs text-gray-400 mb-2">
                    IMAGE PREVIEW
                  </p>

                  <div className="overflow-hidden rounded-xl border border-[#c6aa79]/20">
                    <img
                      src={previewUrl}
                      alt="Dish preview"
                      className="w-full h-44 object-cover"
                    />
                  </div>

                  {imageUrl && (
                    <p className="text-xs text-green-400 mt-2">
                      ✓{" "}
                      {manualImage
                        ? "Image uploaded to Cloudinary"
                        : selectedImageName
                          ? `Selected: ${selectedImageName}`
                          : "Dish image selected automatically"}
                    </p>
                  )}
                </div>
              )}

              {manualImage && (
                <button
                  type="button"
                  onClick={() => {
                    setManualImage(false);
                    setImageUrl("");
                    setPreviewUrl("");
                    setImageResults([]);
                    setSelectedImageName("");

                    const fileInput = document.getElementById(
                      "dish-image"
                    ) as HTMLInputElement | null;

                    if (fileInput) fileInput.value = "";
                  }}
                  className="text-xs text-[#c6aa79] mt-3 hover:underline"
                >
                  Use automatic image selection again
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || uploading || autoImageLoading}
              className="w-full bg-[#c6aa79] text-[#171713] py-3 rounded-xl text-sm font-semibold hover:bg-[#ddc397] disabled:opacity-50"
            >
              {uploading
                ? "Uploading Image..."
                : autoImageLoading
                  ? "Finding Dish Image..."
                  : submitting
                    ? "Please wait..."
                    : editingId !== null
                      ? "Update Menu Item"
                      : "＋ Add Menu Item"}
            </button>

            {editingId !== null && (
              <button
                type="button"
                onClick={resetForm}
                className="w-full border border-white/20 text-gray-300 py-3 rounded-xl text-sm hover:bg-white/5"
              >
                Cancel Editing
              </button>
            )}
          </form>
        </div>

        {/* MENU LIST */}
        <div className={`${cardClass} xl:col-span-2`}>
          <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
            <div>
              <h3 className="text-2xl font-serif">All Menu Items</h3>
              <p className="text-xs text-gray-500 mt-2">
                Showing {filteredItems.length} of {items.length} items
              </p>
            </div>

            <button
              onClick={() => fetchMenu(true)}
              disabled={refreshing}
              className="border border-[#c6aa79]/30 text-[#c6aa79] px-4 py-2 rounded-lg text-xs disabled:opacity-50"
            >
              {refreshing ? "Refreshing..." : "↻ Refresh"}
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 mb-4">
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, description or category..."
              className={`${inputClass} sm:col-span-2`}
            />

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={inputClass}
            >
              <option value="all">All Categories</option>
              {categories.map((cat: string) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className={inputClass}
            >
              <option value="all">All Prices</option>
              <option value="low">Below PKR 500</option>
              <option value="high">PKR 500 and above</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={`${inputClass} sm:col-span-2`}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>

          {(searchTerm ||
            filter !== "all" ||
            categoryFilter !== "all" ||
            sortBy !== "newest") && (
            <button
              onClick={() => {
                setSearchTerm("");
                setFilter("all");
                setCategoryFilter("all");
                setSortBy("newest");
              }}
              className="text-xs text-[#c6aa79] hover:underline mb-5"
            >
              Clear search and filters
            </button>
          )}

          {loading ? (
            <p className="text-gray-500 text-sm py-8">
              Loading menu...
            </p>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-white/10 rounded-xl">
              <p className="text-3xl text-gray-600">☷</p>
              <p className="text-gray-400 text-sm mt-4">
                No matching menu items found.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item: MenuItem) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-white/10 hover:border-[#c6aa79]/30"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-20 h-20 rounded-xl object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-xl bg-[#11120f] border border-white/10 flex items-center justify-center text-[#c6aa79] text-2xl shrink-0">
                        ☷
                      </div>
                    )}

                    <div className="min-w-0">
                      <h4 className="font-semibold break-words">
                        {item.name}
                      </h4>

                      <span className="inline-block mt-2 text-[10px] px-2 py-1 rounded-full bg-[#c6aa79]/10 text-[#c6aa79] border border-[#c6aa79]/20">
                        {item.category || "Uncategorized"}
                      </span>

                      <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                        {item.description || "No description"}
                      </p>

                      <p className="text-[#c6aa79] text-sm font-semibold mt-3">
                        {currency(Number(item.price) || 0)}
                      </p>

                      <span
                        className={`inline-block mt-2 text-[10px] px-2 py-1 rounded-full ${
                          item.image_url
                            ? "bg-green-500/10 text-green-400"
                            : "bg-orange-500/10 text-orange-400"
                        }`}
                      >
                        {item.image_url ? "Image available" : "No image"}
                      </span>

                      <span
                        className={`inline-block mt-2 ml-2 text-[10px] px-2 py-1 rounded-full ${
                          item.is_available !== false
                            ? "bg-green-500/10 text-green-400"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >
                        {item.is_available !== false
                          ? "Available"
                          : "Unavailable"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      onClick={() => handleAvailabilityToggle(item)}
                      disabled={updatingAvailabilityId === item.id}
                      className={`border px-3 py-2 rounded-lg text-xs disabled:opacity-50 ${
                        item.is_available !== false
                          ? "border-orange-500/30 text-orange-400"
                          : "border-green-500/30 text-green-400"
                      }`}
                    >
                      {updatingAvailabilityId === item.id
                        ? "Updating..."
                        : item.is_available !== false
                          ? "Mark Unavailable"
                          : "Make Available"}
                    </button>

                    <button
                      onClick={() => handleEdit(item)}
                      className="border border-[#c6aa79]/40 text-[#c6aa79] px-4 py-2 rounded-lg text-xs"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingId === item.id}
                      className="border border-red-500/30 text-red-400 px-4 py-2 rounded-lg text-xs disabled:opacity-50"
                    >
                      {deletingId === item.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
