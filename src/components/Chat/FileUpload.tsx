import { useCallback, useMemo } from "react";
import styled from "styled-components";
import { useDropzone, type FileRejection } from "react-dropzone";
import { formatBytes, isImage } from "@/utils/fileUtils";

const Box = styled.div<{ $drag?: boolean }>`
  border: 2px dashed
    ${({ $drag }) => ($drag ? "var(--accent)" : "var(--border)")};
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  cursor: pointer;
  transition: border-color 120ms ease, background 120ms ease;
  &:hover {
    background: var(--hover);
  }
`;
const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;
const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 10px;
  margin-top: 10px;
`;
const Item = styled.div`
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 8px;
  background: #fff;
`;
const Thumb = styled.img`
  width: 100%;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
  background: #f1f5f9;
`;
const Small = styled.div`
  color: var(--muted);
  font-size: 12px;
`;
const Remove = styled.button.attrs({ type: "button" })`
  /* styles */
`;

type Props = {
  files: File[];
  addFiles: (files: File[]) => void;
  removeAt: (idx: number) => void;
  accept: Record<string, string[]>;
  maxFiles: number;
  maxSize: number;
  errors?: { message: string; file?: File }[];
};

export default function FileUpload({
  files,
  addFiles,
  removeAt,
  accept,
  maxFiles,
  maxSize,
  errors = [],
}: Props) {
  const onDrop = useCallback(
    (accepted: File[], rejected: FileRejection[]) => {
      if (accepted?.length) addFiles(accepted);
      if (rejected?.length) {
        const msgs = rejected
          .map(
            (r) =>
              `${r.file.name}: ${r.errors.map((e) => e.message).join(", ")}`
          )
          .join("\n");
        console.warn("Rejected:", msgs);
      }
    },
    [addFiles]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    multiple: true,
    maxFiles,
    maxSize,
  });

  const previews = useMemo(
    () =>
      files.map((f) => ({
        url: isImage(f.type) ? URL.createObjectURL(f) : null,
      })),
    [files]
  );

  return (
    <div>
      <Box {...getRootProps()} $drag={isDragActive}>
        <input {...getInputProps()} />
        <Row>
          <div>
            <strong>Attach files</strong> (drag & drop or click)
          </div>
          <Small>
            {files.length}/{maxFiles} · Max{" "}
            {Math.round(maxSize / (1024 * 1024))}MB
          </Small>
        </Row>
      </Box>

      {!!errors.length && (
        <Small style={{ color: "#dc2626", marginTop: 6 }}>
          {errors.map((e, i) => (
            <div key={i}>
              {e.file?.name ? `${e.file.name}: ` : ""}
              {e.message}
            </div>
          ))}
        </Small>
      )}

      {!!files.length && (
        <Grid>
          {files.map((f, i) => (
            <Item key={i}>
              {previews[i].url ? (
                <Thumb src={previews[i].url!} alt={f.name} />
              ) : (
                <Small>Preview not available</Small>
              )}
              <div
                style={{
                  fontSize: 13,
                  marginTop: 6,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
                title={f.name}
              >
                {f.name}
              </div>
              <Small>
                {f.type || "file"} · {formatBytes(f.size)}
              </Small>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <Remove
                  onClick={() => {
                    removeAt(i);
                  }}
                >
                  Remove
                </Remove>
              </div>
            </Item>
          ))}
        </Grid>
      )}
    </div>
  );
}
