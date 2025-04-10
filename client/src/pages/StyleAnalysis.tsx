import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, Image as ImageIcon, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select";

interface ClassicStyleAnalysis {
  dominantColors: string[];
  styleCategories: string[];
  recommendations: any[];
  detailedAnalysis?: string; // Added for the narrative style analysis
  styleKeywords?: string[]; // Added for precise keyword extraction
}

interface FormattedStyleAnalysis {
  colorPalette: string[];
  fit: string;
  aesthetic: string;
}

export default function StyleAnalysis() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [classicAnalysisResult, setClassicAnalysisResult] = useState<ClassicStyleAnalysis | null>(null);
  const [formattedAnalysisResult, setFormattedAnalysisResult] = useState<FormattedStyleAnalysis | null>(null);
  const [analysisMode, setAnalysisMode] = useState<"classic" | "formatted">("formatted"); // Default to new format
  const [error, setError] = useState<string | null>(null);
  const [selectedGender, setSelectedGender] = useState<string>("auto"); // Default to auto-detect
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);
  const { toast } = useToast();

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setError(null); // Clear any previous errors
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          variant: "destructive",
          title: "File too large",
          description: "Please select an image under 5MB"
        });
        return;
      }

      if (!file.type.startsWith('image/')) {
        toast({
          variant: "destructive",
          title: "Invalid file type",
          description: "Please select an image file"
        });
        return;
      }

      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Function to analyze the last uploaded image
  const analyzeLastUploadedImage = async () => {
    try {
      setIsAnalyzing(true);
      setError(null);
      setClassicAnalysisResult(null);
      setFormattedAnalysisResult(null);
      
      console.log("Analyzing last uploaded image...");
      
      const response = await fetch('/api/style-analysis/last-image');
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'No previous image found');
      }
      
      const data = await response.json();
      console.log("Last image analysis result:", data);
      
      // Set the formatted analysis result
      setFormattedAnalysisResult(data);
      setAnalysisMode('formatted'); // Switch to formatted view
      
      toast({
        title: "Analysis Complete",
        description: "Last uploaded image analysis completed successfully!"
      });
    } catch (error: any) {
      console.error('Error analyzing last image:', error);
      setError(error.message || 'Failed to analyze last uploaded image.');
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No previous image found or analysis failed."
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Function to fetch product recommendations based on gender
  const getProductRecommendations = async (
    styleKeywords: string[] = [],
    styleCategories: string[] = [],
    colors: string[] = [],
    gender: string = "auto"
  ) => {
    try {
      setIsLoadingRecommendations(true);

      // Prepare the query parameters
      const params = new URLSearchParams();
      if (styleKeywords && styleKeywords.length) {
        params.append("keywords", styleKeywords.join(","));
      }
      if (styleCategories && styleCategories.length) {
        params.append("categories", styleCategories.join(","));
      }
      if (colors && colors.length) {
        params.append("colors", colors.join(","));
      }
      
      // Only add gender if it's not "auto"
      if (gender && gender !== "auto") {
        params.append("gender", gender);
      }

      console.log(`Fetching recommendations with gender: ${gender}`);
      
      // Make the API request
      const response = await fetch(`/api/product-recommendations?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error("Failed to fetch product recommendations");
      }
      
      const data = await response.json();
      
      // Update the recommendations in the existing analysis result
      if (classicAnalysisResult) {
        setClassicAnalysisResult({
          ...classicAnalysisResult,
          recommendations: data.products || []
        });
      }
      
      // Create a user-friendly gender message
      let genderMessage = "automatic detection";
      if (gender === "men") genderMessage = "men's fashion";
      if (gender === "women") genderMessage = "women's fashion";
      if (gender === "unisex") genderMessage = "unisex / all genders";
      
      toast({
        title: "Recommendations Updated",
        description: `Showing ${data.products?.length || 0} products tailored for ${genderMessage}`
      });
      
    } catch (error: any) {
      console.error("Error fetching recommendations:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update product recommendations"
      });
    } finally {
      setIsLoadingRecommendations(false);
    }
  };

  // Update recommendations when gender selection changes
  useEffect(() => {
    if (classicAnalysisResult && selectedGender) {
      // Only fetch if we have analysis results
      getProductRecommendations(
        classicAnalysisResult.styleKeywords,
        classicAnalysisResult.styleCategories,
        classicAnalysisResult.dominantColors,
        selectedGender
      );
    }
  }, [selectedGender]);

  const handleAnalyzeStyle = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);
    setError(null);
    setClassicAnalysisResult(null);
    setFormattedAnalysisResult(null);
    
    const formData = new FormData();
    formData.append('image', selectedImage);

    try {
      console.log(`Sending image for ${analysisMode} style analysis...`);
      
      // Use different endpoints based on analysis mode
      const endpoint = analysisMode === 'formatted' 
        ? '/api/style-analysis/formatted' 
        : '/api/style-analysis';
      
      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error((data.message || data.fit || 'Failed to analyze style'));
      }

      console.log("Analysis result:", data);
      
      // Store results in the appropriate state based on mode
      if (analysisMode === 'formatted') {
        setFormattedAnalysisResult(data);
      } else {
        // For classic mode, the API returns a wrapper with success property
        if (!data.success) {
          throw new Error(data.message || 'Analysis failed');
        }
        
        // Extract both the analysis object and the detailed narrative analysis
        const analysisResult = {
          ...data.analysis,
          detailedAnalysis: data.detailedAnalysis || data.analysis.detailedAnalysis
        };
        
        setClassicAnalysisResult(analysisResult);
      }
      
      toast({
        title: "Analysis Complete",
        description: "Your style has been analyzed successfully!"
      });
    } catch (error: any) {
      console.error('Error analyzing style:', error);
      setError(error.message || 'Failed to analyze style. Please try again.');
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to analyze style. Please try again."
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Style Analysis</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-xl font-semibold mb-2">Upload Your Style Image</h2>
                <p className="text-muted-foreground mb-4">
                  Upload a photo of your outfit or style inspiration to get personalized analysis
                </p>
              </div>

              {/* Analysis Mode Selection */}
              <Tabs 
                value={analysisMode} 
                onValueChange={(value) => setAnalysisMode(value as "classic" | "formatted")}
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="formatted">Structured Analysis</TabsTrigger>
                  <TabsTrigger value="classic">Detailed Analysis</TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                {previewUrl ? (
                  <div className="space-y-4">
                    <div className="relative aspect-square max-w-sm mx-auto">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="rounded-lg object-cover w-full h-full"
                      />
                    </div>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setSelectedImage(null);
                        setPreviewUrl(null);
                        setClassicAnalysisResult(null);
                        setFormattedAnalysisResult(null);
                        setError(null);
                      }}
                    >
                      Remove Image
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="mx-auto w-12 h-12 text-muted-foreground">
                      <ImageIcon className="w-full h-full" />
                    </div>
                    <div>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                        id="image-upload"
                      />
                      <Button asChild variant="outline">
                        <label htmlFor="image-upload" className="cursor-pointer">
                          <Upload className="w-4 h-4 mr-2" />
                          Choose Image
                        </label>
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Supported formats: JPG, PNG (max 5MB)
                    </p>
                    
                    <div className="mt-4">
                      <Button 
                        variant="outline"
                        onClick={analyzeLastUploadedImage}
                        disabled={isAnalyzing}
                      >
                        Use Last Uploaded Image
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {error && (
                <div className="text-red-500 text-sm text-center">
                  {error}
                </div>
              )}

              <Button 
                className="w-full" 
                size="lg"
                disabled={!selectedImage || isAnalyzing}
                onClick={handleAnalyzeStyle}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  `Analyze My Style (${analysisMode === 'formatted' ? 'Structured' : 'Detailed'})`
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Display results based on analysis mode */}
        {formattedAnalysisResult && analysisMode === 'formatted' && (
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Style Analysis Results</h2>

              <div className="space-y-8">
                <div>
                  <h3 className="font-medium mb-3">Color Palette</h3>
                  <div className="flex flex-wrap gap-2">
                    {formattedAnalysisResult.colorPalette.map((color: string, index: number) => (
                      <div key={index} className="flex flex-col items-center">
                        <div
                          className="w-10 h-10 rounded-full border"
                          style={{ backgroundColor: color.toLowerCase() }}
                          title={color}
                        />
                        <span className="text-xs mt-1">{color}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-medium mb-2">Fit Description</h3>
                  <div className="bg-muted p-3 rounded">
                    <p>{formattedAnalysisResult.fit}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-medium mb-2">Style Aesthetic</h3>
                  <div className="bg-muted p-3 rounded">
                    <p>{formattedAnalysisResult.aesthetic}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {classicAnalysisResult && analysisMode === 'classic' && (
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Style Analysis Results</h2>

              <div className="space-y-6">
                {/* Narrative Style Analysis */}
                {classicAnalysisResult.detailedAnalysis && (
                  <div className="mb-8">
                    <h3 className="font-medium mb-3">Professional Style Assessment</h3>
                    <div className="prose prose-sm max-w-none">
                      {classicAnalysisResult.detailedAnalysis.split('\n\n').map((paragraph, idx) => (
                        <p key={idx} className="mb-4 text-justify leading-relaxed">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="font-medium mb-2">Dominant Colors</h3>
                  <div className="flex flex-wrap gap-2">
                    {classicAnalysisResult.dominantColors.map((color: string, index: number) => (
                      <div key={index} className="flex flex-col items-center">
                        <div
                          className="w-10 h-10 rounded-full border"
                          style={{ backgroundColor: color }}
                          title={color}
                        />
                        <span className="text-xs mt-1">{color}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-medium mb-2">Style Categories</h3>
                  <div className="flex flex-wrap gap-2">
                    {classicAnalysisResult.styleCategories.map((category: string, index: number) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-secondary rounded-full text-sm"
                      >
                        {category}
                      </span>
                    ))}
                  </div>
                </div>
                
                {/* Display extracted style keywords */}
                {classicAnalysisResult.styleKeywords && classicAnalysisResult.styleKeywords.length > 0 && (
                  <div>
                    <h3 className="font-medium mb-2">Style Keywords</h3>
                    <div className="flex flex-wrap gap-2">
                      {classicAnalysisResult.styleKeywords.map((keyword: string, index: number) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      These precise keywords are extracted from your style assessment and will be used to find more relevant product recommendations.
                    </p>
                  </div>
                )}

                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-medium">Recommended Items</h3>
                    <div className="flex items-center gap-2">
                      <label htmlFor="gender-select" className="text-sm text-muted-foreground">
                        Gender Filter:
                      </label>
                      <Select 
                        value={selectedGender} 
                        onValueChange={setSelectedGender}
                      >
                        <SelectTrigger className="w-[140px] h-8" id="gender-select">
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="auto">Auto-Detect</SelectItem>
                          <SelectItem value="men">Men</SelectItem>
                          <SelectItem value="women">Women</SelectItem>
                          <SelectItem value="unisex">Unisex / All Genders</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  {isLoadingRecommendations ? (
                    <div className="flex justify-center items-center py-8">
                      <Loader2 className="w-8 h-8 animate-spin text-primary/70" />
                      <span className="ml-2">Updating recommendations...</span>
                    </div>
                  ) : classicAnalysisResult.recommendations.length > 0 ? (
                    <div className="grid gap-4">
                      {classicAnalysisResult.recommendations.map((product: any, index: number) => (
                        <Card key={index}>
                          <CardContent className="p-4">
                            <div className="flex gap-4">
                              <div className="w-24 h-32 relative rounded overflow-hidden bg-gray-100">
                                <a 
                                  href={product.productUrl} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  title="View product on retailer website"
                                  className="block h-full"
                                >
                                  {product.imageUrl ? (
                                    <img
                                      src={product.imageUrl}
                                      alt={product.name}
                                      className="object-cover absolute inset-0 w-full h-full transition-transform hover:scale-110 duration-200"
                                      onError={(e) => {
                                        // Import the handleImageError function from utils
                                        import('../utils/imageHelpers')
                                          .then(module => {
                                            // Use the handleImageError function from the module
                                            module.handleImageError(e, {
                                              backupImageUrls: product.backupImageUrls,
                                              backupImageUrl: product.backupImageUrl
                                            });
                                          })
                                          .catch(() => {
                                            // Fallback if import fails
                                            const target = e.target as HTMLImageElement;
                                            console.log(`Image failed to load: ${target.src}`);
                                            target.src = `https://placehold.co/300x400/e2e8f0/1e293b?text=${encodeURIComponent(product.brand)}`;
                                            target.classList.remove('hover:scale-110');
                                          });
                                      }}
                                    />
                                  ) : (
                                    <div className="flex items-center justify-center h-full w-full text-gray-400">
                                      <ImageIcon size={24} />
                                    </div>
                                  )}
                                </a>
                              </div>
                              <div className="flex flex-col flex-1">
                                <a 
                                  href={product.productUrl} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="hover:underline"
                                >
                                  <h4 className="font-medium line-clamp-2">{product.name}</h4>
                                </a>
                                <p className="text-sm text-muted-foreground">{product.brand}</p>
                                <p className="text-sm font-medium mt-1">{typeof product.price === 'object' ? 
                                  `$${product.price.current || product.price.value || '299.99'}` : 
                                  product.price}</p>
                                {product.description && (
                                  <p className="text-xs text-muted-foreground mt-2 line-clamp-3">
                                    {product.description}
                                  </p>
                                )}
                                {product.tags && product.tags.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-2">
                                    {product.tags.map((tag: string, tagIndex: number) => {
                                      // Check if this is a keyword tag with specific format
                                      const isKeywordMatch = tag.startsWith('keyword:');
                                      const tagText = isKeywordMatch ? tag.replace('keyword:', '') : tag;
                                      
                                      return (
                                        <span
                                          key={tagIndex}
                                          className={`px-2 py-0.5 rounded-full text-xs ${
                                            isKeywordMatch 
                                              ? 'bg-primary/20 text-primary font-medium' 
                                              : 'bg-secondary'
                                          }`}
                                          title={isKeywordMatch ? 'Matched keyword' : 'Style category'}
                                        >
                                          {tagText}
                                        </span>
                                      );
                                    })}
                                  </div>
                                )}
                                
                                {/* Show relevance score if available */}
                                {product.relevanceScore > 0 && (
                                  <div className="mt-2">
                                    <span className="text-xs text-muted-foreground">
                                      Relevance match: {product.relevanceScore}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No product recommendations found for this style.</p>
                      <p className="text-sm mt-2">Try uploading a different image or adjusting the analysis mode.</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}