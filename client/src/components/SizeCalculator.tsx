import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function SizeCalculator() {
  const [measurements, setMeasurements] = useState({
    chest: "",
    waist: "",
    hips: "",
  });

  const [brand, setBrand] = useState("");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-4">Size Calculator</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Enter your measurements to find your perfect size across different brands
        </p>
      </div>

      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="brand">Select Brand</Label>
          <Select value={brand} onValueChange={setBrand}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a brand" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="zara">Zara</SelectItem>
              <SelectItem value="hm">H&M</SelectItem>
              <SelectItem value="uniqlo">Uniqlo</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="chest">Chest (cm)</Label>
          <Input
            id="chest"
            value={measurements.chest}
            onChange={(e) =>
              setMeasurements({ ...measurements, chest: e.target.value })
            }
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="waist">Waist (cm)</Label>
          <Input
            id="waist"
            value={measurements.waist}
            onChange={(e) =>
              setMeasurements({ ...measurements, waist: e.target.value })
            }
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="hips">Hips (cm)</Label>
          <Input
            id="hips"
            value={measurements.hips}
            onChange={(e) =>
              setMeasurements({ ...measurements, hips: e.target.value })
            }
          />
        </div>

        <Button className="mt-4">Calculate Size</Button>
      </div>
    </div>
  );
}
