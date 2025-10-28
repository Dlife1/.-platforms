
'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/icons';
import { useAuth } from '@/components/firebase-provider';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase-client';
import { Skeleton } from '@/components/ui/skeleton';
import { Track } from '@/lib/firebase-schema';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { onTrackUploadAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from '@/components/ui/textarea';
import convert from 'xml-js';

const ddexExample = `<?xml version="1.0" encoding="UTF-8"?>
<ern:NewReleaseMessage 
    xmlns:ern="http://ddex.net/xml/ern/382" 
    xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" 
    xsi:schemaLocation="http://ddex.net/xml/ern/382 http://ddex.net/xml/ern/382/ern-messaging.xsd" 
    MessageSchemaVersionId="2016/12/21" 
    LanguageAndScriptCode="en">

    <MessageHeader>
        <MessageThreadId>ERN_191234567892</MessageThreadId>
        <MessageId>MSG_191234567892_01</MessageId>
        <MessageSender>
            <PartyId>DPID:WEARETRIDTERCET</PartyId>
            <PartyName><FullName>WE ARE Tri 𝕯Tercet DA Zac𝕯ʷ𝔷ᵃ𝔠ᵗ❦︎ᵗˢ Music</FullName></PartyName>
        </MessageSender>
        <MessageRecipient>
            <PartyId>DPID:AMAZONMUSIC</PartyId>
            <PartyName><FullName>Amazon Music</FullName></PartyName>
        </MessageRecipient>
        <MessageCreatedDateTime>2025-10-10T20:36:00Z</MessageCreatedDateTime>
    </MessageHeader>

    <UpdateIndicator>OriginalMessage</UpdateIndicator>
    
    <ResourceList>
        <SoundRecording>
            <SoundRecordingType>MusicalWorkSoundRecording</SoundRecordingType>
            <ResourceId><ISRC>QZ1232500012</ISRC></ResourceId>
            <ReferenceTitle><TitleText>flipa rhythm outflow EM</TitleText></ReferenceTitle>
            <Duration>PT3M15S</Duration>
            <SoundRecordingDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                 <PLine><Year>2025</Year><PLineText>℗ 2025 WE ARE Tri 𝕯Tercet DA Zac𝕯ʷ𝔷ᵃ𝔠ᵗ❦︎ᵗˢ Music</PLineText></PLine>
            </SoundRecordingDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <SoundRecordingType>MusicalWorkSoundRecording</SoundRecordingType>
            <ResourceId><ISRC>QZ1232500013</ISRC></ResourceId>
            <ReferenceTitle><TitleText>break free</TitleText></ReferenceTitle>
            <Duration>PT3M05S</Duration>
             <SoundRecordingDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                 <PLine><Year>2025</Year><PLineText>℗ 2025 WE ARE Tri 𝕯Tercet DA Zac𝕯ʷ𝔷ᵃ𝔠ᵗ❦︎ᵗˢ Music</PLineText></PLine>
            </SoundRecordingDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <SoundRecordingType>MusicalWorkSoundRecording</SoundRecordingType>
            <ResourceId><ISRC>QZ1232500014</ISRC></ResourceId>
            <ReferenceTitle><TitleText>flip a rhythm</TitleText></ReferenceTitle>
            <Duration>PT2M10S</Duration>
             <SoundRecordingDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                 <PLine><Year>2025</Year><PLineText>℗ 2025 WE ARE Tri 𝕯Tercet DA Zac𝕯ʷ𝔷ᵃ𝔠ᵗ❦︎ᵗˢ Music</PLineText></PLine>
            </SoundRecordingDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <SoundRecordingType>MusicalWorkSoundRecording</SoundRecordingType>
            <ResourceId><ISRC>QZ1232500015</ISRC></ResourceId>
            <ReferenceTitle><TitleText>sk8 zilla</TitleText></ReferenceTitle>
            <Duration>PT3M00S</Duration>
             <SoundRecordingDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                 <PLine><Year>2025</Year><PLineText>℗ 2025 WE ARE Tri 𝕯Tercet DA Zac𝕯ʷ𝔷ᵃ𝔠ᵗ❦︎ᵗˢ Music</PLineText></PLine>
            </SoundRecordingDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <SoundRecordingType>MusicalWorkSoundRecording</SoundRecordingType>
            <ResourceId><ISRC>QZ1232500016</ISRC></ResourceId>
            <ReferenceTitle><TitleText>ninja word smith</TitleText></ReferenceTitle>
            <Duration>PT2M30S</Duration>
             <SoundRecordingDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                 <PLine><Year>2025</Year><PLineText>℗ 2025 WE ARE Tri 𝕯Tercet DA Zac𝕯ʷ𝔷ᵃ𝔠ᵗ❦︎ᵗˢ Music</PLineText></PLine>
            </SoundRecordingDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <SoundRecordingType>MusicalWorkSoundRecording</SoundRecordingType>
            <ResourceId><ISRC>QZ1232500017</ISRC></ResourceId>
            <ReferenceTitle><TitleText>mind flipping 2.1</TitleText></ReferenceTitle>
            <Duration>PT3M12S</Duration>
             <SoundRecordingDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                 <PLine><Year>2025</Year><PLineText>℗ 2025 WE ARE Tri 𝕯Tercet DA Zac𝕯ʷ𝔷ᵃ𝔠ᵗ❦︎ᵗˢ Music</PLineText></PLine>
            </SoundRecordingDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <SoundRecordingType>MusicalWorkSoundRecording</SoundRecordingType>
            <ResourceId><ISRC>QZ1232500018</ISRC></ResourceId>
            <ReferenceTitle><TitleText>future's present for the past</TitleText></ReferenceTitle>
            <Duration>PT2M25S</Duration>
             <SoundRecordingDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                 <PLine><Year>2025</Year><PLineText>℗ 2025 WE ARE Tri 𝕯Tercet DA Zac𝕯ʷ𝔷ᵃ𝔠ᵗ❦︎ᵗˢ Music</PLineText></PLine>
            </SoundRecordingDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <SoundRecordingType>MusicalWorkSoundRecording</SoundRecordingType>
            <ResourceId><ISRC>QZ1232500019</ISRC></ResourceId>
            <ReferenceTitle><TitleText>acrobat anthems</TitleText></ReferenceTitle>
            <Duration>PT2M18S</Duration>
             <SoundRecordingDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                 <PLine><Year>2025</Year><PLineText>℗ 2025 WE ARE Tri 𝕯Tercet DA Zac𝕯ʷ𝔷ᵃ𝔠ᵗ❦︎ᵗˢ Music</PLineText></PLine>
            </SoundRecordingDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <SoundRecordingType>MusicalWorkSoundRecording</SoundRecordingType>
            <ResourceId><ISRC>QZ1232500020</ISRC></ResourceId>
            <ReferenceTitle><TitleText>dream team is in the house</TitleText></ReferenceTitle>
            <Duration>PT3M02S</Duration>
             <SoundRecordingDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                 <PLine><Year>2025</Year><PLineText>℗ 2025 WE ARE Tri 𝕯Tercet DA Zac𝕯ʷ𝔷ᵃ𝔠ᵗ❦︎ᵗˢ Music</PLineText></PLine>
            </SoundRecordingDetailsByTerritory>
        </SoundRecording>
        <SoundRecording>
            <SoundRecordingType>MusicalWorkSoundRecording</SoundRecordingType>
            <ResourceId><ISRC>QZ1232500021</ISRC></ResourceId>
            <ReferenceTitle><TitleText>landing switch</TitleText></ReferenceTitle>
            <Duration>PT1M30S</Duration>
             <SoundRecordingDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                 <PLine><Year>2025</Year><PLineText>℗ 2025 WE ARE Tri 𝕯Tercet DA Zac𝕯ʷ𝔷ᵃ𝔠ᵗ❦︎ᵗˢ Music</PLineText></PLine>
            </SoundRecordingDetailsByTerritory>
        </SoundRecording>

        <Image>
            <ImageType>FrontCoverImage</ImageType>
            <ResourceId>
                <ProprietaryId Namespace="DPID:WEARETRIDTERCET">IMG_191234567892</ProprietaryId>
            </ResourceId>
            <ImageDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                <ParentalWarningType>Explicit</ParentalWarningType>
            </ImageDetailsByTerritory>
        </Image>
    </ResourceList>
    
    <ReleaseList>
        <Release>
            <ReleaseId><ICPN IsEan="false">191234567892</ICPN></ReleaseId>
            <ReferenceTitle><TitleText>I'm Zacdwatts</TitleText></ReferenceTitle>
            <ReleaseResourceReferenceList>
                <ReleaseResourceReference ReleaseResourceType="PrimaryResource">A1</ReleaseResourceReference>
                <ReleaseResourceReference ReleaseResourceType="PrimaryResource">A2</ReleaseResourceReference>
                <ReleaseResourceReference ReleaseResourceType="PrimaryResource">A3</ReleaseResourceReference>
                <ReleaseResourceReference ReleaseResourceType="PrimaryResource">A4</ReleaseResourceReference>
                <ReleaseResourceReference ReleaseResourceType="PrimaryResource">A5</ReleaseResourceReference>
                <ReleaseResourceReference ReleaseResourceType="PrimaryResource">A6</ReleaseResourceReference>
                <ReleaseResourceReference ReleaseResourceType="PrimaryResource">A7</ReleaseResourceReference>
                <ReleaseResourceReference ReleaseResourceType="PrimaryResource">A8</ReleaseResourceReference>
                <ReleaseResourceReference ReleaseResourceType="PrimaryResource">A9</ReleaseResourceReference>
                <ReleaseResourceReference ReleaseResourceType="PrimaryResource">A10</ReleaseResourceReference>
            </ReleaseResourceReferenceList>
            <ReleaseDetailsByTerritory>
                <TerritoryCode>Worldwide</TerritoryCode>
                <DisplayArtist>
                    <PartyName><FullName>ZacDWatts</FullName></PartyName>
                    <ArtistRole>MainArtist</ArtistRole>
                </DisplayArtist>
                <ParentalWarningType>Explicit</ParentalWarningType>
                <Genre>
                    <GenreText>Hip-Hop/Rap</GenreText>
                    <SubGenre>Lyrical Hip-Hop</SubGenre>
                </Genre>
                <PLine>
                    <Year>2025</Year>
                    <PLineText>℗ 2025 WE ARE Tri 𝕯Tercet DA Zac𝕯ʷ𝔷ᵃ𝔠ᵗ❦︎ᵗˢ Music</PLineText>
                </PLine>
                <CLine>
                    <Year>2025</Year>
                    <CLineText>© 2025 WE ARE Tri 𝕯Tercet DA Zac𝕯ʷ𝔷ᵃ𝔠ᵗ❦︎ᵗˢ Music</CLineText>
                </CLine>
                <ReleaseDate>2025-11-21</ReleaseDate>
            </ReleaseDetailsByTerritory>
        </Release>
    </ReleaseList>
    
    <DealList>
        <ReleaseDeal>
            <DealReleaseReference>R0</DealReleaseReference>
            <Deal>
                <DealTerms>
                    <TerritoryCode>Worldwide</TerritoryCode>
                    <ValidityPeriod><StartDate>2025-11-21</StartDate></ValidityPeriod>
                    <CommercialModelType>AdvertisementSupportedModel</CommercialModelType>
                    <CommercialModelType>SubscriptionModel</CommercialModelType>
                    <CommercialModelType>PayAsYouGoModel</CommercialModelType>
                    <Usage><UseType>Stream</UseType></Usage>
                    <Usage><UseType>PermanentDownload</UseType></Usage>
                </DealTerms>
            </Deal>
        </ReleaseDeal>
    </DealList>
</ern:NewReleaseMessage>
`;

const DdexImporter = () => {
    const [xmlInput, setXmlInput] = useState(ddexExample);
    const [parsedData, setParsedData] = useState<any>(null);
    const [isParsing, setIsParsing] = useState(false);
    const [isRegistering, setIsRegistering] = useState(false);
    const { toast } = useToast();
    const { user } = useAuth();

    const handleParse = () => {
        setIsParsing(true);
        try {
            const result = convert.xml2js(xmlInput, { compact: true, spaces: 2 });
            setParsedData(result);
            toast({ title: "XML Parsed Successfully", description: "Review the release details below." });
        } catch (error: any) {
            toast({ variant: 'destructive', title: "XML Parsing Failed", description: error.message });
            setParsedData(null);
        } finally {
            setIsParsing(false);
        }
    };

    const handleRegister = async () => {
        if (!parsedData || !user) {
            toast({ variant: 'destructive', title: "Registration Failed", description: "No parsed data or user not logged in." });
            return;
        }
        setIsRegistering(true);
        const tracks = parsedData['ern:NewReleaseMessage'].ResourceList.SoundRecording;

        try {
            let registeredCount = 0;
            // Use for...of loop to ensure sequential processing
            for (const track of tracks) {
                const title = track.ReferenceTitle.TitleText._text;
                const response = await onTrackUploadAction({
                    artistId: user.uid,
                    artistName: user.displayName || 'Unknown Artist',
                    title: title,
                    storagePath: `ddex_import/tracks/${user.uid}/${title}.wav`,
                    artworkPath: `ddex_import/artwork/${user.uid}/${title}.jpg`,
                });
                if (response.success) {
                    registeredCount++;
                } else {
                    throw new Error(response.error || `Failed to register track: ${title}`);
                }
            }
            toast({ title: "Release Registered!", description: `${registeredCount} tracks have been sent for processing.` });
            setParsedData(null);
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Registration Failed', description: error.message });
        } finally {
            setIsRegistering(false);
        }
    };

    const release = parsedData?.['ern:NewReleaseMessage']?.ReleaseList?.Release;
    const tracks = parsedData?.['ern:NewReleaseMessage']?.ResourceList?.SoundRecording;
    const image = parsedData?.['ern:NewReleaseMessage']?.ResourceList?.Image;

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Import DDEX ERN</CardTitle>
                    <CardDescription>Paste your Electronic Release Notification XML below to import a release.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Textarea
                        value={xmlInput}
                        onChange={(e) => setXmlInput(e.target.value)}
                        rows={15}
                        className="font-mono text-xs"
                        placeholder="Paste your DDEX XML here..."
                    />
                    <Button onClick={handleParse} disabled={isParsing || !xmlInput}>
                        {isParsing ? <Icons.spinner className="animate-spin mr-2" /> : <Icons.wand className="mr-2" />}
                        Parse & Review
                    </Button>
                </CardContent>
            </Card>

            {parsedData && release && (
                <Card className="animate-in fade-in-50">
                    <CardHeader>
                        <CardTitle className="font-headline text-2xl text-primary">Review Release: {release.ReferenceTitle.TitleText._text}</CardTitle>
                        <CardDescription>Artist: {release.ReleaseDetailsByTerritory.DisplayArtist.PartyName.FullName._text}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <h3 className="font-semibold mb-2">Tracks ({Array.isArray(tracks) ? tracks.length : 1})</h3>
                            <div className="border rounded-md">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>ISRC</TableHead>
                                            <TableHead>Title</TableHead>
                                            <TableHead>Duration</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {(Array.isArray(tracks) ? tracks : [tracks]).map((track: any, index: number) => (
                                            <TableRow key={index}>
                                                <TableCell className="font-mono text-xs">{track.ResourceId.ISRC._text}</TableCell>
                                                <TableCell>{track.ReferenceTitle.TitleText._text}</TableCell>
                                                <TableCell>{track.Duration._text.replace('PT','').replace('M',':').replace('S','')}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>

                        {image && (
                            <div>
                                <h3 className="font-semibold mb-2">Artwork</h3>
                                <p className="text-sm text-muted-foreground">
                                    <span className="font-medium text-foreground">{image.ImageType._text}:</span> {image.ResourceId.ProprietaryId._text}
                                </p>
                            </div>
                        )}
                        
                        <Button onClick={handleRegister} disabled={isRegistering} className="w-full">
                            {isRegistering ? <Icons.spinner className="animate-spin mr-2" /> : <Icons.upload className="mr-2" />}
                            Register This Release
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};


const ManualUpload = () => {
    const { user } = useAuth();
    const { toast } = useToast();
    const [isUploading, setIsUploading] = useState(false);
    const [songTitle, setSongTitle] = useState('');

     const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user || !songTitle) {
            toast({ variant: 'destructive', title: 'Missing Information', description: 'Please enter a song title.' });
            return;
        }
        setIsUploading(true);
        try {
            const response = await onTrackUploadAction({
                artistId: user.uid,
                artistName: user.displayName || 'Unknown Artist',
                title: songTitle,
                storagePath: `tracks/${user.uid}/${songTitle}.wav`,
                artworkPath: `artwork/${user.uid}/${songTitle}.jpg`,
            });
            if (response.success) {
                toast({ title: 'Upload Successful!', description: `Track "${songTitle}" is now being processed.` });
                setSongTitle('');
            } else {
                throw new Error(response.error || 'Failed to upload track.');
            }
        } catch (error: any) {
             toast({ variant: 'destructive', title: 'Upload Failed', description: error.message });
        } finally {
            setIsUploading(false);
        }
    }

    return (
         <Card>
            <CardHeader>
            <CardTitle className="font-headline">Upload New Music</CardTitle>
            <CardDescription>
                Provide your music, artwork, and metadata. We'll handle the rest.
            </CardDescription>
            </CardHeader>
            <CardContent>
            <form onSubmit={handleUpload} className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="song-title">Song Title</Label>
                    <Input id="song-title" placeholder="Enter song title" value={songTitle} onChange={(e) => setSongTitle(e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="album-title">Album / EP (Optional)</Label>
                    <Input id="album-title" placeholder="Enter album or EP title" />
                </div>
                </div>
                <div className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="audio-file">Audio File (WAV, FLAC, MP3)</Label>
                    <Input id="audio-file" type="file" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="artwork-file">Artwork (JPG, PNG)</Label>
                    <Input id="artwork-file" type="file" />
                </div>
                </div>
                <div className="md:col-span-2">
                <Button type="submit" className="w-full md:w-auto" disabled={isUploading}>
                    {isUploading ? <Icons.spinner className="animate-spin mr-2" /> : <Icons.upload className="mr-2 h-4 w-4" />}
                    {isUploading ? 'Processing...' : 'Upload & Analyze'}
                </Button>
                </div>
            </form>
            </CardContent>
        </Card>
    );
};


const MetadataDisplay = ({ track }: { track: Track }) => {
    if (!track.metadata) {
      return <p>No metadata available for this track.</p>;
    }
  
    const { coreAnalysis, semanticEnrichment, forwardThinkingLayers, jsonLd, associatedMedia } = track.metadata;
  
    return (
      <ScrollArea className="h-[70vh] pr-6">
        <div className="space-y-6">
          <section>
            <h3 className="text-lg font-semibold font-headline text-primary mb-2">Core Analysis</h3>
            <div className="text-sm space-y-1 bg-muted/50 p-4 rounded-md">
              <p><strong>Content:</strong> {coreAnalysis.content}</p>
              <p><strong>Technical:</strong> {coreAnalysis.technical}</p>
              <p><strong>Structural:</strong> {coreAnalysis.structural}</p>
            </div>
          </section>
  
          <section>
            <h3 className="text-lg font-semibold font-headline text-accent mb-2">Semantic Enrichment</h3>
            <div className="text-sm space-y-2 bg-muted/50 p-4 rounded-md">
              <div>
                <strong>Alternative Titles:</strong>
                <ul className="list-disc list-inside pl-2">
                  {semanticEnrichment.titles.map((t, i) => <li key={i}>{t}</li>)}
                </ul>
              </div>
              <div>
                <strong>Tags:</strong>
                <div className="flex flex-wrap gap-1 mt-1">
                  {semanticEnrichment.tags.map((t, i) => <Badge key={i} variant="secondary">{t}</Badge>)}
                </div>
              </div>
            </div>
          </section>
  
          <section>
            <h3 className="text-lg font-semibold font-headline mb-2">Forward-Thinking Layers</h3>
             <div className="text-sm space-y-2 bg-muted/50 p-4 rounded-md">
                <p><strong>Accessibility:</strong> {forwardThinkingLayers.accessibility}</p>
                <p><strong>Ethical Provenance:</strong> {forwardThinkingLayers.ethicalProvenance}</p>
            </div>
          </section>
  
          <section>
            <h3 className="text-lg font-semibold font-headline text-primary mb-2">JSON-LD (MusicRecording)</h3>
            <pre className="text-xs bg-muted/50 p-4 rounded-md overflow-x-auto">
              <code>{jsonLd}</code>
            </pre>
          </section>

          {associatedMedia && associatedMedia.length > 0 && (
            <section>
                <h3 className="text-lg font-semibold font-headline text-primary mb-2">Associated Media JSON-LD (ImageObject)</h3>
                {associatedMedia.map((media, i) => (
                    <pre key={i} className="text-xs bg-muted/50 p-4 rounded-md overflow-x-auto">
                        <code>{media}</code>
                    </pre>
                ))}
            </section>
          )}

        </div>
      </ScrollArea>
    );
};


export default function UploadPage() {
    const { user } = useAuth();
    const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);

    const tracksQuery = user && db ? query(
        collection(db, 'tracks'),
        where('artistId', '==', user.uid)
    ) : null;
    const [tracksSnapshot, loadingTracks] = useCollection(tracksQuery);

    const getStatus = (title: string) => {
        if (title.includes('Data Bloom')) return 'Live';
        if (title.includes('mind flipping')) return 'Processing';
        if (title.includes('past now future')) return 'Live';
        if (title.includes('Neon Dreams')) return 'Live';
        if (title.includes('Starlight Echoes')) return 'Processing';
        if (title.includes('Digital Sunset')) return 'Draft';
        return 'Draft';
    }

  return (
    <>
    <div className="space-y-8">
       <Tabs defaultValue="ddex">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="ddex">DDEX Import</TabsTrigger>
                <TabsTrigger value="upload">Upload</TabsTrigger>
            </TabsList>
            <TabsContent value="upload" className="mt-6">
                <ManualUpload />
            </TabsContent>
            <TabsContent value="ddex" className="mt-6">
                <DdexImporter />
            </TabsContent>
        </Tabs>

      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">My Music</CardTitle>
          <CardDescription>Manage your uploaded tracks and view their status.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Album</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Earnings (30d)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
                {loadingTracks && Array.from({length: 3}).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                    </TableRow>
                ))}
              {tracksSnapshot?.docs.map((doc) => {
                const track = doc.data() as Track;
                const status = getStatus(track.title);
                return (
                    <TableRow key={doc.id} onClick={() => setSelectedTrack(track as Track)} className="cursor-pointer">
                        <TableCell className="font-medium">{track.title}</TableCell>
                        <TableCell>{track.title.includes('Data Bloom') ? 'Aethelred/Dax Collab' : 'SYNAPTIC STATIC'}</TableCell>
                        <TableCell>
                        <Badge variant={
                            status === 'Live' ? 'default' 
                            : status === 'Processing' ? 'secondary' 
                            : 'outline'
                        }
                        className={
                        status === 'Live' ? 'bg-green-500/20 text-green-400 border-green-500/30' 
                        : status === 'Processing' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                        : ''
                        }
                        >
                        {status}
                        </Badge>
                        </TableCell>
                        <TableCell className="text-right">{status === 'Live' ? '$2,142.00' : '$0.00'}</TableCell>
                    </TableRow>
                )
              })}
              {!loadingTracks && tracksSnapshot?.empty && (
                <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                        No tracks uploaded yet.
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
    <Dialog open={!!selectedTrack} onOpenChange={(open) => !open && setSelectedTrack(null)}>
        <DialogContent className="max-w-3xl">
            <DialogHeader>
            <DialogTitle className="font-headline text-2xl">Metadata for "{selectedTrack?.title}"</DialogTitle>
            <DialogDescription>
                Rich metadata generated by LinkZ AI.
            </DialogDescription>
            </DialogHeader>
            {selectedTrack && <MetadataDisplay track={selectedTrack} />}
        </DialogContent>
    </Dialog>
    </>
  );
}
