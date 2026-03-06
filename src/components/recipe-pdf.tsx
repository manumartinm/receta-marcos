import {
  Document,
  Font,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";

import type { RecipeWithDishPhoto } from "@/lib/types";

Font.register({
  family: "Helvetica",
  fonts: [{ src: "Helvetica" }, { src: "Helvetica-Bold", fontWeight: 700 }],
});

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    padding: 24,
    color: "#111827",
  },
  title: {
    fontSize: 17,
    fontWeight: 700,
    marginBottom: 10,
    textTransform: "uppercase",
  },
  topSection: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 10,
  },
  topMeta: {
    flex: 1.4,
    borderWidth: 1,
    borderColor: "#d1d5db",
    padding: 8,
    gap: 3,
  },
  photoBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#d1d5db",
    justifyContent: "center",
    alignItems: "center",
    minHeight: 140,
    padding: 6,
  },
  photo: {
    width: "100%",
    height: 128,
    objectFit: "cover",
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: 700,
    marginBottom: 4,
  },
  infoLine: {
    flexDirection: "row",
    gap: 4,
    marginBottom: 2,
  },
  infoLabel: {
    fontWeight: 700,
    width: 150,
  },
  allergensWrap: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    padding: 8,
    marginBottom: 10,
  },
  allergensGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  allergenItem: {
    width: "50%",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingRight: 10,
    marginBottom: 2,
  },
  mainGrid: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  panel: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    padding: 8,
    flex: 1,
  },
  ingredientsPanel: {
    flex: 1.1,
  },
  processPanel: {
    flex: 1.8,
  },
  utensilsPanel: {
    flex: 1,
  },
  itemText: {
    marginBottom: 3,
    lineHeight: 1.3,
  },
  footerBox: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    padding: 8,
  },
});

const allergenLabels = [
  ["lacteos", "Lacteos"],
  ["crustaceos", "Crustaceos"],
  ["huevo", "Huevo"],
  ["pescados", "Pescados"],
  ["cereales", "Cereales"],
  ["altramuces", "Altramuces"],
  ["frutos_secos", "Frutos secos"],
  ["apio", "Apio"],
  ["cacahuetes", "Cacahuetes"],
  ["sulfitos", "Sulfitos"],
  ["moluscos", "Moluscos"],
  ["mostaza", "Mostaza"],
  ["soja", "Soja"],
  ["sesamo", "Sesamo"],
] as const;

export function RecipePdfDocument({ recipe }: { recipe: RecipeWithDishPhoto }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>{recipe.titulo}</Text>

        <View style={styles.topSection}>
          <View style={styles.topMeta}>
            <Text style={styles.sectionLabel}>Ficha tecnica</Text>
            <View style={styles.infoLine}>
              <Text style={styles.infoLabel}>Tipo:</Text>
              <Text>{recipe.tipo}</Text>
            </View>
            <View style={styles.infoLine}>
              <Text style={styles.infoLabel}>Nº raciones:</Text>
              <Text>{recipe.raciones}</Text>
            </View>
            <View style={styles.infoLine}>
              <Text style={styles.infoLabel}>Temperatura de servicio:</Text>
              <Text>{recipe.temperatura_servicio}</Text>
            </View>
            <View style={styles.infoLine}>
              <Text style={styles.infoLabel}>Tecnica:</Text>
              <Text>{recipe.tecnica}</Text>
            </View>
            <View style={styles.infoLine}>
              <Text style={styles.infoLabel}>Tiempo de elaboracion:</Text>
              <Text>{recipe.tiempo_elaboracion}</Text>
            </View>
          </View>

          <View style={styles.photoBox}>
            {recipe.imagen_plato ? (
              // eslint-disable-next-line jsx-a11y/alt-text
              <Image src={recipe.imagen_plato} style={styles.photo} />
            ) : (
              <Text>Adjuntar imagen</Text>
            )}
          </View>
        </View>

        <View style={styles.allergensWrap}>
          <Text style={styles.sectionLabel}>Alergenos</Text>
          <View style={styles.allergensGrid}>
            {allergenLabels.map(([key, label]) => (
              <View key={key} style={styles.allergenItem}>
                <Text>{label}</Text>
                <Text>{recipe.alergenos[key] ? "SI" : "NO"}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.mainGrid}>
          <View style={[styles.panel, styles.ingredientsPanel]}>
            <Text style={styles.sectionLabel}>Ingredientes</Text>
            {recipe.ingredientes.map((ingredient) => (
              <Text key={ingredient.id} style={styles.itemText}>
                • {ingredient.nombre} — {ingredient.cantidad} {ingredient.unidad}
              </Text>
            ))}
          </View>

          <View style={[styles.panel, styles.processPanel]}>
            <Text style={styles.sectionLabel}>Proceso de elaboracion</Text>
            {recipe.proceso_elaboracion.map((step, index) => (
              <Text key={`${step}-${index}`} style={styles.itemText}>
                {index + 1}. {step}
              </Text>
            ))}
          </View>

          <View style={[styles.panel, styles.utensilsPanel]}>
            <Text style={styles.sectionLabel}>Utensilios</Text>
            {recipe.utensilios.map((utensil, index) => (
              <Text key={`${utensil}-${index}`} style={styles.itemText}>
                • {utensil}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.footerBox}>
          <Text style={styles.sectionLabel}>Acabado y presentacion</Text>
          <Text>{recipe.acabado_presentacion}</Text>
        </View>
      </Page>
    </Document>
  );
}
