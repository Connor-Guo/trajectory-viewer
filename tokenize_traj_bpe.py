import pandas as pd
import h3
import folium
import math
import io
from tokenizers import Tokenizer, models, trainers, pre_tokenizers

# 1. Setup Data (Simulating the file read)
df = pd.read_csv('data/dev/0z349.csv')[::4]  # CA3699

# 2. H3 Conversion & Error Calculation
H3_RES = 11  # Setting resolution 11 (approx 25m edge)


def haversine(lat1, lon1, lat2, lon2):
    R = 6371000  # Radius of Earth in meters
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return 2 * R * math.atan2(math.sqrt(a), math.sqrt(1 - a))


h3_indices = []
errors = []
trajectory_points = []  # For visualization

print(f"Processing {len(df)} points with H3 Resolution {H3_RES}...")

for index, row in df.iterrows():
    lat = row['Latitude']
    lon = row['Longitude']

    # Get H3 Index
    h3_idx = h3.latlng_to_cell(lat, lon, H3_RES)
    h3_indices.append(h3_idx)

    # Calculate Error (Distance from actual point to H3 center)
    center_lat, center_lon = h3.cell_to_latlng(h3_idx)
    dist_error = haversine(lat, lon, center_lat, center_lon)
    errors.append(dist_error)

    trajectory_points.append([lat, lon])

avg_error = sum(errors) / len(errors)
print(f"Average Quantization Error: {avg_error:.2f} meters")

# 3. BPE Tokenization
# We treat the list of H3 strings as our corpus.
# We want to tokenize the H3 strings themselves to reduce vocabulary.

tokenizer = Tokenizer(models.BPE())
tokenizer.pre_tokenizer = pre_tokenizers.ByteLevel(add_prefix_space=False)
trainer = trainers.BpeTrainer(vocab_size=1000, min_frequency=1)

# Train on our H3 strings
tokenizer.train_from_iterator(h3_indices, trainer=trainer)

print("\n--- BPE Tokenization Sample ---")
sample_h3 = h3_indices[0]
encoded = tokenizer.encode(sample_h3)
print(f"Original H3: {sample_h3}")
print(f"Tokens: {encoded.tokens}")
print(f"Token IDs: {encoded.ids}")

# 4. Visualization
m = folium.Map(location=trajectory_points[0], zoom_start=15, tiles="CartoDB positron")

# Draw the actual flight path
folium.PolyLine(trajectory_points, color="blue", weight=2, opacity=0.8, tooltip="Flight Path").add_to(m)

# Draw the H3 Grids
for h3_idx in h3_indices:
    # Get boundary coordinates
    boundary = h3.cell_to_boundary(h3_idx)
    # Folium expects list of [lat, lon], h3 returns tuple.
    folium.Polygon(
        locations=boundary,
        color="red",
        weight=1,
        fill=True,
        fill_opacity=0.2,
        tooltip=f"H3: {h3_idx}"
    ).add_to(m)

# Save map
m.save("trajectory_h3.html")
print("\nMap saved to 'trajectory_h3.html'")